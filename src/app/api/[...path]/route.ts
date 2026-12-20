import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { SESSION } from "@/config/constants";
import { backendFetch } from "@/lib/api/backend";
import { errorResponse, handleRouteError, isSameOrigin } from "@/lib/api/route-helpers";

type Context = { params: Promise<{ path: string[] }> };

// Ces routes ont leur propre gestionnaire : elles posent les cookies
const BLOCKED = new Set(["auth/login", "auth/register", "auth/refresh", "auth/logout"]);
const FORWARDED_HEADERS = [
  "content-type",
  "accept",
  "accept-language",
  "idempotency-key",
  "x-forwarded-for",
];

const isUnsafeSegment = (segment: string) =>
  segment === "" || segment === "." || segment === ".." || /[\\/]/.test(segment);

async function relay(request: NextRequest, { params }: Context) {
  const { path } = await params;
  if (path.some(isUnsafeSegment)) return errorResponse(400, "BAD_REQUEST", "Chemin invalide");
  if (BLOCKED.has(path.join("/"))) return errorResponse(404, "NOT_FOUND", "Route introuvable");

  const mutating = request.method !== "GET" && request.method !== "HEAD";
  if (mutating && !isSameOrigin(request)) return errorResponse(403, "FORBIDDEN", "Origine refusée");

  const headers = new Headers();
  for (const name of FORWARDED_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const token = (await cookies()).get(SESSION.accessCookie)?.value;
    const target = `/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;
    const response = await backendFetch(target, {
      method: request.method,
      headers,
      token,
      body: mutating ? await request.arrayBuffer() : undefined,
    });

    return new NextResponse(response.status === 204 ? null : response.body, {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("content-type") ?? "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export const GET = relay;
export const POST = relay;
export const PUT = relay;
export const PATCH = relay;
export const DELETE = relay;
