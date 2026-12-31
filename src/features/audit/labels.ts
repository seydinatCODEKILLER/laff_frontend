import type { AuditAction } from "./types";

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  PARTNER_REVIEWED: "Décision partenaire",
  PARTNER_DOCUMENT_REPLACED: "Document remplacé",
  USER_DEACTIVATED: "Compte désactivé",
  USER_REACTIVATED: "Compte réactivé",
  ZONE_CREATED: "Zone créée",
  ZONE_UPDATED: "Zone modifiée",
  TARIFF_SAVED: "Tarif enregistré",
  DELIVERY_CANCELLED: "Livraison annulée",
  DELIVERY_INCIDENT: "Incident",
  PASSWORD_RESET: "Mot de passe réinitialisé",
};

/** Actions proposées comme filtres, de la plus fréquente à la plus rare */
export const AUDIT_FILTER_ACTIONS: AuditAction[] = [
  "PARTNER_REVIEWED",
  "DELIVERY_CANCELLED",
  "DELIVERY_INCIDENT",
  "TARIFF_SAVED",
  "ZONE_CREATED",
  "ZONE_UPDATED",
  "USER_DEACTIVATED",
  "USER_REACTIVATED",
  "PARTNER_DOCUMENT_REPLACED",
  "PASSWORD_RESET",
];

const DATE_TIME = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Dakar",
});

export const formatLogDateTime = (iso: string) => DATE_TIME.format(new Date(iso));