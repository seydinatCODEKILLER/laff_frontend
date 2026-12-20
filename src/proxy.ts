import { NextResponse, type NextRequest } from "next/server";
import { SESSION } from "@/config/constants";
import { ROUTES, isProtectedPath } from "@/config/routes";
import { clearSessionCookies, setSessionCookies } from "@/lib/auth/cookies";
import { refreshTokens } from "@/lib/auth/refresh";

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isApi = pathname.startsWith("/api/");
  const apply: Array<(response: NextResponse) => void> = [];

  const access = request.cookies.get(SESSION.accessCookie)?.value;
  const refresh = request.cookies.get(SESSION.refreshCookie)?.value;
  let hasSession = Boolean(access ?? refresh);

  // Le cookie d'accès expire avant le jeton : on le renouvelle ici, une seule fois
  if (!access && refresh && !pathname.startsWith("/api/auth/")) {
    const apiUrl = (process.env.API_URL ?? "").replace(/\/+$/, "");
    const result = await refreshTokens(apiUrl, refresh);

    if (result.status === "ok") {
      // Les routes et pages qui suivent voient déjà les nouveaux cookies
      request.cookies.set(SESSION.accessCookie, result.tokens.accessToken);
      request.cookies.set(SESSION.refreshCookie, result.tokens.refreshToken);
      apply.push((response) => setSessionCookies(response.cookies, result.tokens));
    } else if (result.status === "invalid") {
      request.cookies.delete(SESSION.accessCookie);
      request.cookies.delete(SESSION.refreshCookie);
      apply.push((response) => clearSessionCookies(response.cookies));
      hasSession = false;
    }
  }

  let response: NextResponse;
  if (!isApi && isProtectedPath(pathname) && !hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = ROUTES.login;
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    response = NextResponse.redirect(url);
  } else {
    response = NextResponse.next({ request });
  }

  apply.forEach((write) => write(response));
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
