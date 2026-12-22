import type { Metadata } from "next";
import { PickupPointsManager, getPickupPoints } from "@/features/shops";
import { getZones } from "@/features/pricing/server";

export const metadata: Metadata = { title: "Points de collecte" };

export default async function PickupPointsPage({
  params,
}: {
  params: Promise<{ shopId: string }>;
}) {
  const { shopId } = await params;
  const [points, zones] = await Promise.all([getPickupPoints(shopId), getZones()]);
  return <PickupPointsManager shopId={shopId} points={points} zones={zones} />;
}
