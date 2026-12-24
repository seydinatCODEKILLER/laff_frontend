import { browserApi } from "@/lib/api/browser";
import type { AdminZone, Tariff } from "./types";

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
};