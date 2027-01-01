import type { VehicleType } from "@/features/verification/types";
import { browserApi } from "@/lib/api/browser";
import type { Slot, SuggestionsResponse, TourCandidates } from "./types";

export interface SuggestionsInput {
  pickupPointId: string;
  date: string;
  slot: Slot;
  vehicle: VehicleType;
}

export const toursApi = {
  suggestions: async (input: SuggestionsInput, signal?: AbortSignal) => {
    const query = { ...input };
    return (
      await browserApi.get<SuggestionsResponse>("/admin/tours/suggestions", { query, signal })
    ).data;
  },

  create: async (input: {
    pickupPointId: string;
    date: string;
    slot: Slot;
    deliveryIds: string[];
  }) => {
    const { data } = await browserApi.post<{ id: string; reference: string }>(
      "/admin/tours",
      input,
    );
    return data;
  },

  reorder: async (tourId: string, deliveryIds: string[]) => {
    await browserApi.patch(`/admin/tours/${encodeURIComponent(tourId)}/stops`, {
      deliveryIds,
    });
  },

  removeStop: async (tourId: string, deliveryId: string) => {
    await browserApi.delete(
      `/admin/tours/${encodeURIComponent(tourId)}/stops/${encodeURIComponent(deliveryId)}`,
    );
  },

  cancel: async (tourId: string) => {
    await browserApi.post(`/admin/tours/${encodeURIComponent(tourId)}/cancel`);
  },

  tourCandidates: async (tourId: string, signal?: AbortSignal) =>
    (
      await browserApi.get<TourCandidates>(
        `/admin/assignments/tour-candidates/${encodeURIComponent(tourId)}`,
        { signal },
      )
    ).data,

  propose: async (input: { tourId: string } & ({ courierId: string } | { companyId: string })) => {
    await browserApi.post("/admin/assignments", input);
  },

  /** Collecte groupée : « j'ai récupéré tous les colis chez la boutique ». */
  pickupAll: async (tourId: string, cashCollected?: boolean) => {
    const { data } = await browserApi.post<{ tourId: string; collected: number }>(
      `/couriers/me/tours/${encodeURIComponent(tourId)}/pickup`,
      { cashCollected },
    );
    return data;
  },
};
