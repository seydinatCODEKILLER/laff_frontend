import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { SESSION } from "@/config/constants";
import { api } from "@/lib/api/server";
import { isApiError } from "@/lib/api/errors";
import type { SessionUser } from "./types";

/** Appelé plusieurs fois dans une même requête : un seul appel au backend */
export const getSession = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION.accessCookie)?.value;
  if (!token) return null;

  try {
    const { data } = await api.get<SessionUser>("/auth/me");
    return data;
  } catch (error) {
    if (isApiError(error) && (error.status === 401 || error.status === 403)) return null;
    throw error;
  }
});
