import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { backendFetch } from "@/lib/api/backend";
import { isSuccess } from "@/lib/api/envelope";
import {
  errorResponse,
  forwardFailure,
  handleRouteError,
  isSameOrigin,
} from "@/lib/api/route-helpers";
import { setSessionCookies } from "./cookies";
import type { Tokens } from "./types";

export async function authenticate(request: Request, path: "/auth/login" | "/auth/register") {
  if (!isSameOrigin(request)) return errorResponse(403, "FORBIDDEN", "Origine refusée");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "BAD_REQUEST", "Corps de requête invalide");
  }

  try {
    const headers = new Headers({ "Content-Type": "application/json" });
    // Pour que la limite de requêtes du backend distingue les visiteurs
    const forwardedFor = request.headers.get("x-forwarded-for");
    if (forwardedFor) headers.set("X-Forwarded-For", forwardedFor);

    const response = await backendFetch(path, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
    const json: unknown = await response.json().catch(() => null);
    if (!response.ok || !isSuccess(json)) return forwardFailure(response.status, json);

    const tokens = json.data as Partial<Tokens>;
    if (!tokens.accessToken || !tokens.refreshToken) {
      return errorResponse(502, "BAD_GATEWAY", "Réponse inattendue du serveur");
    }

    setSessionCookies(await cookies(), tokens as Tokens);

    // On renvoie le profil pour que le client sache où rediriger selon le rôle
    const me = await backendFetch("/auth/me", { token: tokens.accessToken });
    const meJson: unknown = await me.json().catch(() => null);
    if (!me.ok || !isSuccess(meJson)) return forwardFailure(me.status, meJson);

    return NextResponse.json(
      { success: true, statusCode: response.status, data: meJson.data },
      { status: response.status, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
