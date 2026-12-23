import { browserApi } from "@/lib/api/browser";
import type { CreateDeliveryPayload } from "./schemas";
import type { Delivery, Quote } from "./types";

export const deliveriesApi = {
  create: async (shopId: string, payload: CreateDeliveryPayload, idempotencyKey: string) =>
    (
      await browserApi.post<Delivery>(`/shops/${shopId}/deliveries`, payload, {
        headers: { "Idempotency-Key": idempotencyKey },
      })
    ).data,
  confirm: async (shopId: string, deliveryId: string) =>
    (await browserApi.post<Delivery>(`/shops/${shopId}/deliveries/${deliveryId}/confirm`)).data,
  cancel: async (shopId: string, deliveryId: string, reason: string) =>
    (
      await browserApi.post<Delivery>(`/shops/${shopId}/deliveries/${deliveryId}/cancel`, {
        reason,
      })
    ).data,
  quote: async (fromZoneId: string, toZoneId: string, signal?: AbortSignal) =>
    (await browserApi.get<Quote>("/pricing/quote", { query: { fromZoneId, toZoneId }, signal }))
      .data,
};
