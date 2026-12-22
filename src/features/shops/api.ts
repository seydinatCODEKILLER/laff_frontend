import { browserApi } from "@/lib/api/browser";
import type { PickupPointChanges, ShopChanges } from "./diff";
import type { PickupPointValues, ShopValues } from "./schemas";
import type { PickupPoint, Shop } from "./types";

export const shopsApi = {
  create: async (values: ShopValues) => (await browserApi.post<Shop>("/shops", values)).data,

  update: async (shopId: string, changes: ShopChanges) =>
    (await browserApi.patch<Shop>(`/shops/${shopId}`, changes)).data,

  uploadLogo: async (shopId: string, file: File) => {
    const body = new FormData();
    body.append("file", file);
    return (await browserApi.put<Shop>(`/shops/${shopId}/logo`, body)).data;
  },

  createPoint: async (shopId: string, values: PickupPointValues) =>
    (await browserApi.post<PickupPoint>(`/shops/${shopId}/pickup-points`, values)).data,

  updatePoint: async (shopId: string, pointId: string, changes: PickupPointChanges) =>
    (await browserApi.patch<PickupPoint>(`/shops/${shopId}/pickup-points/${pointId}`, changes))
      .data,

  deletePoint: (shopId: string, pointId: string) =>
    browserApi.delete(`/shops/${shopId}/pickup-points/${pointId}`),
};
