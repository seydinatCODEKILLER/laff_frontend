import type { Role } from "@/config/roles";

/** Actions sensibles consignées par le backend (module `audit`). */
export type AuditAction =
  | "PARTNER_REVIEWED"
  | "PARTNER_DOCUMENT_REPLACED"
  | "USER_DEACTIVATED"
  | "USER_REACTIVATED"
  | "ZONE_CREATED"
  | "ZONE_UPDATED"
  | "TARIFF_SAVED"
  | "DELIVERY_CANCELLED"
  | "DELIVERY_INCIDENT"
  | "PASSWORD_RESET";

export interface AuditLog {
  id: string;
  action: AuditAction;
  /** `null` : action système (tâche planifiée) */
  actorId: string | null;
  actorRole: Role | null;
  targetType: string | null;
  targetId: string | null;
  description: string;
  /** Contexte additionnel : motif, note, valeurs… */
  metadata: Record<string, unknown> | null;
  createdAt: string;
  /** Nom figé au moment de l'action ; `null` si compte supprimé */
  actorName: string | null;
}

export interface AuditFilters {
  q?: string;
  action?: AuditAction;
  page?: number;
}
