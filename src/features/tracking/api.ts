import { browserApi } from "@/lib/api/browser";
import type { TrackingSlot } from "./types";

export const trackingApi = {
  changeSlot: async (input: { token: string; scheduledDate: string; slot: TrackingSlot }) => {
    const { token, ...body } = input;
    await browserApi.patch(`/tracking/${encodeURIComponent(token)}`, body);
  },
};