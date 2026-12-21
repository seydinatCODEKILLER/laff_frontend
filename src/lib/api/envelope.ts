import { ApiError } from "./errors";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface ApiResult<T, M = undefined> {
  data: T;
  meta?: M;
}

export type PaginatedResult<T> = ApiResult<T[], PaginationMeta>;

export interface ApiSuccess {
  success: true;
  statusCode: number;
  data: unknown;
  meta?: unknown;
}

export interface ApiFailure {
  success: false;
  statusCode: number;
  error: { code: string; message: string; details?: string[] };
  path?: string;
  timestamp?: string;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const isSuccess = (value: unknown): value is ApiSuccess =>
  isObject(value) && value.success === true;

export const isFailure = (value: unknown): value is ApiFailure =>
  isObject(value) && value.success === false && isObject(value.error);

export function toApiError(status: number, body: unknown): ApiError {
  if (status === 429) {
    return new ApiError(429, "TOO_MANY_REQUESTS", "Trop de tentatives. Réessayez dans une minute.");
  }
  if (isFailure(body)) {
    return new ApiError(status, body.error.code, body.error.message, body.error.details ?? []);
  }
  return new ApiError(status, "UNKNOWN_ERROR", "Une erreur inattendue est survenue");
}

export async function parseResponse<T, M = undefined>(
  response: Response,
): Promise<ApiResult<T, M>> {
  if (response.status === 204) return { data: undefined as T };

  const body: unknown = await response.json().catch(() => null);
  if (response.ok && isSuccess(body)) {
    return { data: body.data as T, meta: body.meta as M | undefined };
  }
  throw toApiError(response.ok ? 502 : response.status, body);
}
