import { browserApi } from "@/lib/api/browser";
import type { ZoneSlots } from "./types";

export const pricingApi = {
  /** Créneaux proposés par une zone de destination (mode économique). */
  zoneSlots: async (zoneId: string, signal?: AbortSignal) =>
    (
      await browserApi.get<ZoneSlots>(`/zones/${encodeURIComponent(zoneId)}/slots`, {
        signal,
      })
    ).data,
};
