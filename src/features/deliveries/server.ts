import "server-only";
import { notFound } from "next/navigation";
import { isApiError } from "@/lib/api/errors";
import type { PaginationMeta } from "@/lib/api/envelope";
import { api } from "@/lib/api/server";
import type { Delivery, DeliveryDetail, DeliveryStatus } from "./types";

export const DELIVERIES_PER_PAGE = 10;

export async function getDeliveries(
  shopId: string,
  { page, status }: { page: number; status?: DeliveryStatus },
) {
  const { data, meta } = await api.get<Delivery[], PaginationMeta>(`/shops/${shopId}/deliveries`, {
    query: { page, limit: DELIVERIES_PER_PAGE, status },
  });
  return {
    deliveries: data,
    total: meta?.total ?? data.length,
    page: meta?.page ?? page,
  };
}

export async function getDelivery(shopId: string, deliveryId: string) {
  try {
    return (await api.get<DeliveryDetail>(`/shops/${shopId}/deliveries/${deliveryId}`)).data;
  } catch (error) {
    if (isApiError(error) && (error.status === 400 || error.status === 404)) notFound();
    throw error;
  }
}
