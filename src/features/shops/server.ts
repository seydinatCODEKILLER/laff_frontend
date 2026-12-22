import "server-only";
import { notFound } from "next/navigation";
import { cache } from "react";
import { isApiError } from "@/lib/api/errors";
import { api } from "@/lib/api/server";
import type { PickupPoint, Shop } from "./types";

async function orNotFound<T>(request: Promise<{ data: T }>): Promise<T> {
  try {
    return (await request).data;
  } catch (error) {
    if (isApiError(error) && (error.status === 400 || error.status === 404)) notFound();
    throw error;
  }
}

export const getShops = cache(async () => (await api.get<Shop[]>("/shops")).data);

export const getShop = cache((shopId: string) => orNotFound(api.get<Shop>(`/shops/${shopId}`)));

export const getPickupPoints = cache((shopId: string) =>
  orNotFound(api.get<PickupPoint[]>(`/shops/${shopId}/pickup-points`)),
);
