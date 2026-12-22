import type { PickupPointValues, ShopValues } from "./schemas";
import type { PickupPoint, Shop } from "./types";

export type ShopChanges = Partial<ShopValues>;
export type PickupPointChanges = Partial<PickupPointValues>;

export function diffShop(shop: Pick<Shop, "name" | "phone">, values: ShopValues): ShopChanges {
  const changes: ShopChanges = {};
  if (values.name !== shop.name) changes.name = values.name;
  if (values.phone !== shop.phone) changes.phone = values.phone;
  return changes;
}

export function diffPickupPoint(
  point: Pick<PickupPoint, "label" | "address" | "zoneId" | "latitude" | "longitude">,
  values: PickupPointValues,
): PickupPointChanges {
  const changes: PickupPointChanges = {};
  if (values.label !== point.label) changes.label = values.label;
  if (values.address !== point.address) changes.address = values.address;
  if (values.zoneId !== point.zoneId) changes.zoneId = values.zoneId;
  if (values.latitude !== point.latitude) changes.latitude = values.latitude;
  if (values.longitude !== point.longitude) changes.longitude = values.longitude;
  return changes;
}