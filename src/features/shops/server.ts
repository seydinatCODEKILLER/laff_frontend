import "server-only";
import { notFound } from "next/navigation";
import { cache } from "react";
import { isApiError } from "@/lib/api/errors";
import { api } from "@/lib/api/server";
import type { PickupPoint, Shop, ShopWithPoints } from "./types";

async function orNotFound<T>(request: Promise<{ data: T }>): Promise<T> {
  try {
    return (await request).data;
  } catch (error) {
    if (isApiError(error) && (error.status === 400 || error.status === 404)) notFound();
    throw error;
  }
}

export const getShops = cache(async (): Promise<ShopWithPoints[]> => {
  const shops = (await api.get<Shop[]>("/shops")).data;
  const counts = await Promise.all(
    shops.map((shop) =>
      api
        .get<PickupPoint[]>(`/shops/${shop.id}/pickup-points`)
        .then((points) => points.data.length)
        .catch(() => 0),
    ),
  );
  return shops.map((shop, index) => ({ ...shop, pickupPointCount: counts[index] ?? 0 }));
});

export const getShop = cache((shopId: string) => orNotFound(api.get<Shop>(`/shops/${shopId}`)));

export const getPickupPoints = cache((shopId: string) =>
  orNotFound(api.get<PickupPoint[]>(`/shops/${shopId}/pickup-points`)),
);
