import type { Role } from "@/config/roles";

export type DeliveryStatusKey =
  | "NEW"
  | "PENDING_CONFIRMATION"
  | "CONFIRMED"
  | "ASSIGNED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "CANCELLED"
  | "INCIDENT";

export interface DailyPoint {
  /** AAAA-MM-JJ */
  date: string;
  /** Livraisons créées ce jour-là */
  created: number;
  /** Livraisons remises ce jour-là */
  delivered: number;
}

export interface PlatformStats {
  /** Période demandée ; null = depuis le début */
  range: { from: string; to: string } | null;
  totalDeliveries: number;
  /** Les statuts sans livraison sont absents */
  byStatus: Partial<Record<DeliveryStatusKey, number>>;
  /** Livrées / (livrées + annulées) ; null tant qu'aucune n'est terminée */
  successRate: number | null;
  cancellationRate: number | null;
  averagePrice: number | null;
  /** Durée moyenne entre la collecte et la livraison */
  averageDeliveryMinutes: number | null;
  availableCouriers: number;
  approvedCompanies: number;
  /** Tournées (phase 2) : volume, achèvement, part des livraisons groupées */
  tours: {
    total: number;
    completed: number;
    groupedDeliveries: number;
    groupedShare: number | null;
  };
  /** Travail en attente aujourd'hui, quelle que soit la période */
  pending: { toAssign: number; incidents: number };
  /** Une entrée par jour ; vide quand aucune période n'est demandée */
  daily: DailyPoint[];
}

export type UserStatus = "active" | "suspended";

export interface UserFilters {
  q?: string;
  role?: Role;
  status?: UserStatus;
  page?: number;
}

export interface AdminUser {
  id: string;
  phone: string;
  email: string | null;
  firstName: string;
  lastName: string;
  role: Role;
  avatarUrl: string | null;
  isActive: boolean;
  createdAt: string;
  emailVerifiedAt: string | null;
}
