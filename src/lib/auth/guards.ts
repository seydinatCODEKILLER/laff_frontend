import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION } from "@/config/constants";
import type { Role } from "@/config/roles";
import { ROLE_HOME, ROUTES } from "@/config/routes";
import { getSession } from "./session";
import type { SessionUser } from "./types";

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession();
  if (session) return session;

  const store = await cookies();
  if (store.has(SESSION.accessCookie)) redirect("/api/auth/session-expired");
  if (store.has(SESSION.refreshCookie)) {
    throw new Error("Le service est momentanément indisponible. Réessayez dans un instant.");
  }
  redirect(ROUTES.login);
}

export async function requireRole(role: Role): Promise<SessionUser> {
  const session = await requireSession();
  if (session.role !== role) redirect(ROLE_HOME[session.role]);
  return session;
}

/** Pour les pages de connexion et d'inscription */
export async function redirectIfAuthenticated(): Promise<void> {
  const session = await getSession();
  if (session) redirect(ROLE_HOME[session.role]);
}