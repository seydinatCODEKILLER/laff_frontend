import "server-only";
import { NextResponse } from "next/server";
import { isFailure } from "./envelope";
import { isApiError } from "./errors";

const NO_STORE = { "Cache-Control": "no-store" };

export function errorResponse(status: number, code: string, message: string, details?: string[]) {
  return NextResponse.json(
    {
      success: false,
      statusCode: status,
      error: { code, message, details },
      timestamp: new Date().toISOString(),
    },
    { status, headers: NO_STORE },
  );
}

export function handleRouteError(error: unknown) {
  if (isApiError(error)) {
    return errorResponse(error.status, error.code, error.message, error.details);
  }
  console.error(error);
  return errorResponse(500, "INTERNAL_SERVER_ERROR", "Erreur interne du serveur");
}

/** Renvoie l'erreur du backend telle quelle, ou une erreur générique si elle est illisible */
export function forwardFailure(status: number, body: unknown) {
  if (isFailure(body)) return NextResponse.json(body, { status, headers: NO_STORE });
  return errorResponse(status, "UNKNOWN_ERROR", "Une erreur inattendue est survenue");
}

/** Protection CSRF : une requête qui modifie des données doit venir de notre propre site */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
