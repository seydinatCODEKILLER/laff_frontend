import "server-only";
import type { PaginationMeta } from "@/lib/api/envelope";
import { api } from "@/lib/api/server";
import { Delivery, DeliveryStatus } from "../types";
import { DELIVERIES_PER_PAGE } from "../server";

/** Toutes les boutiques confondues, les plus récentes d'abord */
export async function getAdminDeliveries({
  page,
  status,
}: {
  page: number;
  status?: DeliveryStatus;
}) {
  const { data, meta } = await api.get<Delivery[], PaginationMeta>("/admin/deliveries", {
    query: { page, limit: DELIVERIES_PER_PAGE, status },
  });
  return { deliveries: data, total: meta?.total ?? data.length };
}