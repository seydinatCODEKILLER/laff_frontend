import type { Delivery, DeliveryStatus } from "@/features/deliveries/types";
import type { ActivityPoint, MerchantKpis, RecentDelivery, StatusCounts } from "./types";

export const MERCHANT_STATUSES: readonly DeliveryStatus[] = [
  "NEW",
  "PENDING_CONFIRMATION",
  "CONFIRMED",
  "ASSIGNED",
  "PICKED_UP",
  "IN_TRANSIT",
  "DELIVERED",
  "CANCELLED",
  "INCIDENT",
];

export const emptyStatusCounts = (): StatusCounts => ({
  NEW: 0,
  PENDING_CONFIRMATION: 0,
  CONFIRMED: 0,
  ASSIGNED: 0,
  PICKED_UP: 0,
  IN_TRANSIT: 0,
  DELIVERED: 0,
  CANCELLED: 0,
  INCIDENT: 0,
});

/** Compte chaque statut sur une liste de livraisons. */
export function countByStatus(deliveries: Iterable<Delivery>): StatusCounts {
  const counts = emptyStatusCounts();
  for (const delivery of deliveries) counts[delivery.status] += 1;
  return counts;
}

/** Jour UTC (AAA-MM-JJ) d'une date ISO ; Dakar vit à l'heure UTC. */
const dayKey = (iso: string) => iso.slice(0, 10);

/**
 * Chiffres clés du tableau de bord.
 * `counts` décrit la fenêtre récente (à 300 livraisons près), `total` est exact.
 */
export function computeKpis(
  counts: StatusCounts,
  total: number,
  window: readonly Delivery[],
): MerchantKpis {
  const delivered = counts.DELIVERED;
  const cancelled = counts.CANCELLED;
  const finished = delivered + cancelled;
  const deliveredWindow = window.filter((delivery) => delivery.status === "DELIVERED");
  const averagePrice =
    deliveredWindow.length > 0
      ? deliveredWindow.reduce((sum, delivery) => sum + delivery.price, 0) / deliveredWindow.length
      : null;

  return {
    total,
    toConfirm: counts.NEW + counts.PENDING_CONFIRMATION,
    awaitingCourier: counts.CONFIRMED,
    enRoute: counts.ASSIGNED + counts.PICKED_UP + counts.IN_TRANSIT,
    delivered,
    cancelled,
    incidents: counts.INCIDENT,
    successRate: finished > 0 ? delivered / finished : null,
    cancellationRate: total > 0 ? cancelled / total : null,
    averagePrice,
  };
}

/** Activité des `days` derniers jours : créées (createdAt) et livrées (deliveredAt). */
export function buildActivity(window: readonly Delivery[], days = 7): ActivityPoint[] {
  const points: ActivityPoint[] = [];
  const now = new Date();
  for (let index = days - 1; index >= 0; index -= 1) {
    const day = new Date(now);
    day.setUTCDate(day.getUTCDate() - index);
    points.push({ date: day.toISOString().slice(0, 10), created: 0, delivered: 0 });
  }
  for (const delivery of window) {
    const point = points.find((item) => item.date === dayKey(delivery.createdAt));
    if (point) point.created += 1;
    if (delivery.status === "DELIVERED" && delivery.deliveredAt) {
      const delivered = points.find((item) => item.date === dayKey(delivery.deliveredAt!));
      if (delivered) delivered.delivered += 1;
    }
  }
  return points;
}

/** Fusionne les livraisons de toutes les boutiques et garde les `limit` plus récentes. */
export function pickRecent(
  entries: readonly RecentDelivery[],
  limit = 5,
): RecentDelivery[] {
  return [...entries]
    .sort((a, b) => b.delivery.createdAt.localeCompare(a.delivery.createdAt))
    .slice(0, limit);
}