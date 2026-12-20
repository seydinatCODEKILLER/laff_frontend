import "server-only";
import { cookies } from "next/headers";
import { SESSION } from "@/config/constants";
import { backendFetch } from "./backend";
import { parseResponse, type ApiResult } from "./envelope";
import { ApiError } from "./errors";
import { buildQuery, type Query } from "./query";

export interface RequestOptions {
  query?: Query;
  auth?: boolean;
  headers?: HeadersInit;
}

async function request<T, M>(
  method: string,
  path: string,
  body: unknown,
  options: RequestOptions,
): Promise<ApiResult<T, M>> {
  let token: string | null = null;
  if (options.auth !== false) {
    token = (await cookies()).get(SESSION.accessCookie)?.value ?? null;
    if (!token) throw new ApiError(401, "UNAUTHORIZED", "Session absente");
  }

  const headers = new Headers(options.headers);
  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    payload = JSON.stringify(body);
  }

  const response = await backendFetch(`${path}${buildQuery(options.query)}`, {
    method,
    headers,
    body: payload,
    token,
  });
  return parseResponse<T, M>(response);
}

export const api = {
  get: <T, M = undefined>(path: string, options: RequestOptions = {}) =>
    request<T, M>("GET", path, undefined, options),
  post: <T, M = undefined>(path: string, body?: unknown, options: RequestOptions = {}) =>
    request<T, M>("POST", path, body, options),
  put: <T, M = undefined>(path: string, body?: unknown, options: RequestOptions = {}) =>
    request<T, M>("PUT", path, body, options),
  patch: <T, M = undefined>(path: string, body?: unknown, options: RequestOptions = {}) =>
    request<T, M>("PATCH", path, body, options),
  delete: <T = void, M = undefined>(path: string, options: RequestOptions = {}) =>
    request<T, M>("DELETE", path, undefined, options),
};
