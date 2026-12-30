import "server-only";
import { cache } from "react";
import type { PaginationMeta } from "@/lib/api/envelope";
import { api } from "@/lib/api/server";
import type { AdminUser, PlatformStats, UserFilters } from "./types";

export const getStats = cache(async (from?: string, to?: string) => {
  const { data } = await api.get<PlatformStats>("/admin/stats", { query: { from, to } });
  return data;
});

export const USERS_PER_PAGE = 20;

export async function getUsers({ page = 1, q, role, status }: UserFilters) {
  const { data, meta } = await api.get<AdminUser[], PaginationMeta>("/admin/users", {
    query: { page, limit: USERS_PER_PAGE, q, role, status },
  });
  return { users: data, total: meta?.total ?? data.length };
}