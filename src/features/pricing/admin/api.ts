import { browserApi } from "@/lib/api/browser";
import type { AdminZone, Tariff, ZoneSlotsConfig } from "./types";
import { TimeSlot } from "@/features/deliveries/types";

export const pricingAdminApi = {
  createZone: async (name: string) =>
    (await browserApi.post<AdminZone>("/admin/zones", { name })).data,

  updateZone: async (input: {
    zoneId: string;
    changes: Partial<Pick<AdminZone, "name" | "isActive">>;
  }) => (await browserApi.patch<AdminZone>(`/admin/zones/${input.zoneId}`, input.changes)).data,

  saveTariff: async (input: {
    fromZoneId: string;
    toZoneId: string;
    standardPrice: number;
    economyPrice: number;
  }) => (await browserApi.put<Tariff>("/admin/tariffs", input)).data,
  /** Configuration des créneaux d'une zone : les trois, proposés ou non. */
  getZoneSlots: async (zoneId: string) =>
    (await browserApi.get<ZoneSlotsConfig>(`/admin/zones/${zoneId}/slots`)).data,

  /** Remplace la configuration : la liste envoyée est exactement ce qui est proposé. */
  saveZoneSlots: async (input: {
    zoneId: string;
    slots: { slot: TimeSlot; startTime: string; endTime: string }[];
  }) =>
    (
      await browserApi.put<ZoneSlotsConfig>(`/admin/zones/${input.zoneId}/slots`, {
        slots: input.slots,
      })
    ).data,
};
