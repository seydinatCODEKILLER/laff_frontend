import { NextResponse, type NextRequest } from "next/server";
import { ROUTES } from "@/config/routes";
import { clearSessionCookies } from "@/lib/auth/cookies";

export function GET(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = ROUTES.login;
  url.search = "";

  const response = NextResponse.redirect(url);
  clearSessionCookies(response.cookies);
  return response;
}