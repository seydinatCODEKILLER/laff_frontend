import { ROUTES } from "@/config/routes";
import type { AuditFilters } from "./types";

/** Adresse du journal avec ses filtres ; la page 1 reste implicite */
export function auditLogsHref(filters: AuditFilters) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.action) params.set("action", filters.action);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  const query = params.toString();
  return `${ROUTES.admin}/audit-logs${query ? `?${query}` : ""}`;
}