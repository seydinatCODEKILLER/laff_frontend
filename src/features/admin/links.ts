import { ROUTES } from "@/config/routes";
import type { UserFilters } from "./types";

/** Adresse de la liste des comptes avec ses filtres ; la page 1 reste implicite */
export function usersHref(filters: UserFilters) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.role) params.set("role", filters.role);
  if (filters.status) params.set("status", filters.status);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  const query = params.toString();
  return `${ROUTES.admin}/users${query ? `?${query}` : ""}`;
}

export const adminHomeHref = (period: string) => `${ROUTES.admin}?period=${period}`;