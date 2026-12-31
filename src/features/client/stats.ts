import type { ClientDelivery, ClientKpis } from "./types";

/** Statuts où le colis n'est plus ni chez la boutique ni chez le client. */
const EN_ROUTE = ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"] as const;
const FINISHED = ["DELIVERED", "CANCELLED"] as const;

/** Compte les livraisons par grande étape, du point de vue du destinataire. */
export function computeKpis(deliveries: readonly ClientDelivery[]): ClientKpis {
  const kpis: ClientKpis = {
    total: deliveries.length,
    preparing: 0,
    enRoute: 0,
    delivered: 0,
    issues: 0,
  };
  for (const delivery of deliveries) {
    if (delivery.status === "DELIVERED") kpis.delivered += 1;
    else if (EN_ROUTE.includes(delivery.status as (typeof EN_ROUTE)[number])) kpis.enRoute += 1;
    else if (delivery.status === "CANCELLED" || delivery.status === "INCIDENT") kpis.issues += 1;
    else kpis.preparing += 1; // NEW, PENDING_CONFIRMATION, CONFIRMED
  }
  return kpis;
}

/** Livraisons non terminées, les plus récentes d'abord (vue « en ce moment »). */
export function pickActive(deliveries: readonly ClientDelivery[], limit = 4): ClientDelivery[] {
  return deliveries
    .filter((delivery) => !FINISHED.includes(delivery.status as (typeof FINISHED)[number]))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}
