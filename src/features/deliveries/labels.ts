import type { CashPayer, DeliveryMode, DeliveryStatus, ParcelSize, TimeSlot } from "./types";

export const STATUS_LABELS: Record<DeliveryStatus, string> = {
  NEW: "À confirmer",
  PENDING_CONFIRMATION: "En attente de confirmation",
  CONFIRMED: "Confirmée",
  ASSIGNED: "Livreur assigné",
  PICKED_UP: "Colis collecté",
  IN_TRANSIT: "En cours de livraison",
  DELIVERED: "Livrée",
  CANCELLED: "Annulée",
  INCIDENT: "Incident signalé",
};

/** Statuts proposés comme filtres, dans l'ordre du parcours d'une livraison */
export const FILTER_STATUSES: DeliveryStatus[] = [
  "NEW",
  "CONFIRMED",
  "ASSIGNED",
  "PICKED_UP",
  "IN_TRANSIT",
  "DELIVERED",
  "INCIDENT",
  "CANCELLED",
];

export const MODE_LABELS: Record<DeliveryMode, string> = {
  STANDARD: "Rapide",
  ECONOMY: "Économique",
};

export const SIZE_LABELS: Record<ParcelSize, string> = {
  SMALL: "Petit",
  MEDIUM: "Moyen",
  LARGE: "Grand",
};

/** Libellés des créneaux, sans horaire : ceux-ci varient selon la zone
 *  de destination (créneaux configurables par zone). */
export const SLOT_LABELS: Record<TimeSlot, string> = {
  MORNING: "Matin",
  AFTERNOON: "Après-midi",
  EVENING: "Soir",
};

export const CASH_PAYER_LABELS: Record<CashPayer, string> = {
  RECIPIENT: "Le destinataire, à la livraison",
  SHOP: "La boutique, à la collecte",
};

const PRICE = new Intl.NumberFormat("fr-FR");
export const formatPrice = (amount: number) => `${PRICE.format(amount)} FCFA`;

const DAY = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const DATE_TIME = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Dakar",
});

/** Pour une date sans heure (créneau programmé) */
export const formatDay = (iso: string) => DAY.format(new Date(iso));
export const formatDateTime = (iso: string) => DATE_TIME.format(new Date(iso));
