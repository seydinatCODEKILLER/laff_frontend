import type { Delivery } from "../types";

/**
 * Une livraison économique ne s'attribue qu'à partir de son jour J (règle du backend).
 * Renvoie ce jour tant qu'il n'est pas arrivé, sinon null.
 */
export function assignableFrom(delivery: Pick<Delivery, "mode" | "scheduledDate">): string | null {
  if (delivery.mode !== "ECONOMY" || !delivery.scheduledDate) return null;
  const today = new Date().toISOString().slice(0, 10);
  return delivery.scheduledDate.slice(0, 10) > today ? delivery.scheduledDate : null;
}
