import "server-only";
import type { PaginationMeta } from "@/lib/api/envelope";
import { api } from "@/lib/api/server";
import type { AuditFilters, AuditLog } from "./types";

export const AUDIT_PER_PAGE = 20;

export async function getAuditLogs({ q, action, page = 1 }: AuditFilters) {
  const { data, meta } = await api.get<AuditLog[], PaginationMeta>("/admin/audit-logs", {
    query: { page, limit: AUDIT_PER_PAGE, q, action },
  });
  return { logs: data, total: meta?.total ?? data.length };
}
