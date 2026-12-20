import { SESSION } from "@/config/constants";
import type { Tokens } from "./types";

export interface CookieOptions {
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax";
  path: string;
  maxAge: number;
}

export interface CookieWriter {
  set(name: string, value: string, options: CookieOptions): unknown;
}

const base = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
});

export function setSessionCookies(writer: CookieWriter, tokens: Tokens) {
  writer.set(SESSION.accessCookie, tokens.accessToken, {
    ...base(),
    maxAge: SESSION.accessMaxAge,
  });
  writer.set(SESSION.refreshCookie, tokens.refreshToken, {
    ...base(),
    maxAge: SESSION.refreshMaxAge,
  });
}

export function clearSessionCookies(writer: CookieWriter) {
  for (const name of [SESSION.accessCookie, SESSION.refreshCookie]) {
    writer.set(name, "", { ...base(), maxAge: 0 });
  }
}
