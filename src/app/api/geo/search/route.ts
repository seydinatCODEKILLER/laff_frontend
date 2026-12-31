import { type NextRequest, NextResponse } from "next/server";
import { errorResponse, handleRouteError, isSameOrigin } from "@/lib/api/route-helpers";
import { buildSearchUrl, toGeoPlaces, type NominatimPlace } from "@/features/geo/nominatim";

export const dynamic = "force-dynamic";

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const CACHE_MAX_ENTRIES = 500;
/** Nominatim demande au maximum 1 requête par seconde, quel que soit le client */
const MIN_UPSTREAM_INTERVAL_MS = 1100;
const UPSTREAM_TIMEOUT_MS = 8000;
/** 30 recherches par minute et par IP : large pour un humain, court pour un robot */
const PER_IP_LIMIT = 30;
const PER_IP_WINDOW_MS = 60 * 1000;

const USER_AGENT = "LAFF-frontend/1.0 (plateforme de livraison, Dakar)";

interface CacheEntry {
  at: number;
  body: string;
}

const cache = new Map<string, CacheEntry>();
const hitsByIp = new Map<string, number[]>();
let lastUpstreamAt = 0;
let queue: Promise<unknown> = Promise.resolve();

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Les appels vers Nominatim passent par un tuyau unique, espacés d'au moins une
 * seconde : la politique d'usage est respectée même si plusieurs utilisateurs
 * cherchent en même temps.
 */
async function serializeUpstream<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const wait = MIN_UPSTREAM_INTERVAL_MS - (Date.now() - lastUpstreamAt);
    if (wait > 0) await sleep(wait);
    lastUpstreamAt = Date.now();
    return task();
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (hitsByIp.size > 1000) {
    for (const [key, times] of hitsByIp) {
      if (times.every((at) => now - at >= PER_IP_WINDOW_MS)) hitsByIp.delete(key);
    }
  }
  const hits = (hitsByIp.get(ip) ?? []).filter((at) => now - at < PER_IP_WINDOW_MS);
  if (hits.length >= PER_IP_LIMIT) {
    hitsByIp.set(ip, hits);
    return true;
  }
  hits.push(now);
  hitsByIp.set(ip, hits);
  return false;
}

function readCache(key: string): string | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.at > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.body;
}

function writeCache(key: string, body: string) {
  cache.set(key, { at: Date.now(), body });
  if (cache.size > CACHE_MAX_ENTRIES) {
    const oldest = cache.keys().next();
    if (!oldest.done) cache.delete(oldest.value);
  }
}

function clientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "local"
  );
}

export async function GET(request: NextRequest) {
  try {
    if (!isSameOrigin(request)) {
      return errorResponse(403, "FORBIDDEN", "Origine refusée");
    }
    if (isRateLimited(clientIp(request))) {
      return errorResponse(
        429,
        "TOO_MANY_REQUESTS",
        "Trop de recherches. Réessayez dans une minute.",
      );
    }

    const q = (request.nextUrl.searchParams.get("q") ?? "").trim();
    if (q.length < 3) {
      return NextResponse.json(
        { success: true, statusCode: 200, data: [] },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    if (q.length > 200) {
      return errorResponse(400, "BAD_REQUEST", "Recherche trop longue");
    }

    const key = q.toLowerCase();
    const cached = readCache(key);
    if (cached) {
      return new NextResponse(cached, {
        status: 200,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    const response = await serializeUpstream(() =>
      fetch(buildSearchUrl(q), {
        headers: { "User-Agent": USER_AGENT, "Accept-Language": "fr" },
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
        cache: "no-store",
      }),
    );

    if (!response.ok) {
      console.error(`Nominatim a répondu ${response.status}`);
      return errorResponse(
        502,
        "GEO_UNAVAILABLE",
        "Recherche d'adresse indisponible pour le moment",
      );
    }

    const raw = (await response.json()) as NominatimPlace[];
    const body = JSON.stringify({
      success: true,
      statusCode: 200,
      data: toGeoPlaces(Array.isArray(raw) ? raw : []),
    });
    writeCache(key, body);

    return new NextResponse(body, {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
