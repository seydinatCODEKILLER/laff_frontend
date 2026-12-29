import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { isApiError } from "@/lib/api/errors";
import { api } from "@/lib/api/server";
import type { TrackedDelivery } from "./types";

/** Route publique : le jeton du lien suffit, aucune session n'est envoyée */
export const getTrackedDelivery = cache(async (token: string) => {
  try {
    const { data } = await api.get<TrackedDelivery>(`/tracking/${encodeURIComponent(token)}`, {
      auth: false,
    });
    return data;
  } catch (error) {
    if (isApiError(error) && (error.status === 404 || error.status === 400)) notFound();
    throw error;
  }
});