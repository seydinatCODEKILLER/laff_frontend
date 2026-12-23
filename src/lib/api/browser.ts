import { parseResponse, type ApiResult } from "./envelope";
import { ApiError, isApiError } from "./errors";
import { buildQuery, type Query } from "./query";

interface BrowserOptions {
  query?: Query;
  signal?: AbortSignal;
  headers?: HeadersInit;
}

async function request<T, M>(
  method: string,
  path: string,
  body: unknown,
  { query, signal, headers: extraHeaders }: BrowserOptions,
): Promise<ApiResult<T, M>> {
  const headers = new Headers(extraHeaders);
  headers.set("Accept", "application/json");
  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    payload = JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(`/api${path}${buildQuery(query)}`, {
      method,
      headers,
      body: payload,
      signal,
      credentials: "same-origin",
    });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === "AbortError") throw cause;
    throw new ApiError(0, "NETWORK_ERROR", "Connexion impossible. Vérifiez votre réseau.", [], {
      cause,
    });
  }

  try {
    return await parseResponse<T, M>(response);
  } catch (error) {
    if (isApiError(error) && error.status === 401 && !path.startsWith("/auth/")) {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/api/auth/session-expired");
    }
    throw error;
  }
}

export const browserApi = {
  get: <T, M = undefined>(path: string, options: BrowserOptions = {}) =>
    request<T, M>("GET", path, undefined, options),
  post: <T, M = undefined>(path: string, body?: unknown, options: BrowserOptions = {}) =>
    request<T, M>("POST", path, body, options),
  put: <T, M = undefined>(path: string, body?: unknown, options: BrowserOptions = {}) =>
    request<T, M>("PUT", path, body, options),
  patch: <T, M = undefined>(path: string, body?: unknown, options: BrowserOptions = {}) =>
    request<T, M>("PATCH", path, body, options),
  delete: <T = void, M = undefined>(path: string, options: BrowserOptions = {}) =>
    request<T, M>("DELETE", path, undefined, options),
};
