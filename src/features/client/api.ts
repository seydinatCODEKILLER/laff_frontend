import type { TimeSlot } from "@/features/deliveries/types";
import { browserApi } from "@/lib/api/browser";

export const clientApi = {
  changeSlot: async (input: { deliveryId: string; scheduledDate: string; slot: TimeSlot }) => {
    const { deliveryId, ...body } = input;
    await browserApi.patch(`/clients/me/deliveries/${encodeURIComponent(deliveryId)}/slot`, body);
  },
};
