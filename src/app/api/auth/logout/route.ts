import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION } from "@/config/constants";
import { backendFetch } from "@/lib/api/backend";
import { errorResponse, isSameOrigin } from "@/lib/api/route-helpers";
import { clearSessionCookies } from "@/lib/auth/cookies";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return errorResponse(403, "FORBIDDEN", "Origine refusée");

  const refreshToken = (await cookies()).get(SESSION.refreshCookie)?.value;
  if (refreshToken) {
    try {
      await backendFetch("/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      // Backend injoignable : on déconnecte quand même l'utilisateur ici
    }
  }

  const response = new NextResponse(null, { status: 204 });
  clearSessionCookies(response.cookies);
  return response;
}