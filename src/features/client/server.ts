import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import type { PaginationMeta } from "@/lib/api/envelope";
import { isApiError } from "@/lib/api/errors";
import { api } from "@/lib/api/server";
import type { DeliveryStatus } from "@/features/deliveries/types";
import { computeKpis, pickActive } from "./stats";
import type { ClientDelivery, ClientDeliveryDetail } from "./types";

export const CLIENT_DELIVERIES_PER_PAGE = 10;

export async function getClientDeliveries({
  page,
  status,
}: {
  page: number;
  status?: DeliveryStatus;
}) {
  const { data, meta } = await api.get<ClientDelivery[], PaginationMeta>("/clients/me/deliveries", {
    query: { page, limit: CLIENT_DELIVERIES_PER_PAGE, status },
  });
  return {
    deliveries: data,
    total: meta?.total ?? data.length,
  };
}

export async function getClientDelivery(deliveryId: string) {
  try {
    return (await api.get<ClientDeliveryDetail>(`/clients/me/deliveries/${deliveryId}`)).data;
  } catch (error) {
    if (isApiError(error) && (error.status === 400 || error.status === 404)) notFound();
    throw error;
  }
}

/**
 * Vue du tableau de bord : les 100 dernières livraisons adressées au
 * numéro suffisent aux compteurs et à la liste « en ce moment ».
 */
export const getClientOverview = cache(async () => {
  const { data } = await api.get<ClientDelivery[], PaginationMeta>("/clients/me/deliveries", {
    query: { page: 1, limit: 100 },
  });
  return {
    kpis: computeKpis(data),
    active: pickActive(data),
    total: data.length,
  };
});
