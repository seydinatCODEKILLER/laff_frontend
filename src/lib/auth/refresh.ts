import type { Tokens } from "./types";

export type RefreshResult =
  { status: "ok"; tokens: Tokens } | { status: "invalid" } | { status: "unavailable" };

const inflight = new Map<string, Promise<RefreshResult>>();

async function callRefresh(apiUrl: string, refreshToken: string): Promise<RefreshResult> {
  try {
    const response = await fetch(`${apiUrl}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    if (response.status === 400 || response.status === 401 || response.status === 403) {
      return { status: "invalid" };
    }
    if (!response.ok) return { status: "unavailable" };

    const json = await response.json();
    const data = json?.data;
    if (typeof data?.accessToken === "string" && typeof data?.refreshToken === "string") {
      return {
        status: "ok",
        tokens: { accessToken: data.accessToken, refreshToken: data.refreshToken },
      };
    }
    return { status: "unavailable" };
  } catch {
    return { status: "unavailable" };
  }
}

/**
 * Plusieurs requêtes peuvent arriver en même temps avec le même cookie expiré.
 * Le jeton de renouvellement ne sert qu'une fois : on ne fait donc qu'un appel,
 * et on garde son résultat 30 secondes pour les requêtes qui arrivent juste après.
 * (Valable pour un seul processus ; avec plusieurs instances, ce partage n'existe pas.)
 */
export function refreshTokens(apiUrl: string, refreshToken: string): Promise<RefreshResult> {
  const existing = inflight.get(refreshToken);
  if (existing) return existing;

  const promise = callRefresh(apiUrl, refreshToken).then((result) => {
    if (result.status === "unavailable") inflight.delete(refreshToken);
    return result;
  });
  inflight.set(refreshToken, promise);
  setTimeout(() => inflight.delete(refreshToken), 30_000);
  return promise;
}
