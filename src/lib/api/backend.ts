import "server-only";
import { API } from "@/config/constants";
import { env } from "@/lib/env";
import { ApiError } from "./errors";

export interface BackendInit {
  method?: string;
  headers?: HeadersInit;
  body?: BodyInit | null;
  token?: string | null;
}

export async function backendFetch(
  path: string,
  { method = "GET", headers, body, token }: BackendInit = {},
): Promise<Response> {
  const finalHeaders = new Headers(headers);
  if (token) finalHeaders.set("Authorization", `Bearer ${token}`);

  try {
    return await fetch(`${env.API_URL}${path}`, {
      method,
      headers: finalHeaders,
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(API.timeoutMs),
    });
  } catch (cause) {
    throw new ApiError(503, "API_UNAVAILABLE", "Le serveur est momentanément injoignable", [], {
      cause,
    });
  }
}
