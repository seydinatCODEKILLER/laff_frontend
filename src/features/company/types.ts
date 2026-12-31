import type { VehicleType } from "@/features/verification/types";

export type VerificationStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";

export interface Company {
  id: string;
  name: string;
  phone: string;
  logoUrl: string | null;
  status: VerificationStatus;
  createdAt: string;
  /** Présentes seulement sur le détail d'une société */
  zones?: { id: string; name: string }[];
}

export interface TeamCourier {
  id: string;
  vehicleType: VehicleType;
  isAvailable: boolean;
  status: VerificationStatus;
  user: { firstName: string; lastName: string; phone: string; avatarUrl: string | null };
}

/** Performance d'un livreur de l'équipe, vue par le gestionnaire. */
export interface CourierStats {
  id: string;
  name: string;
  vehicleType: VehicleType;
  status: VerificationStatus;
  isAvailable: boolean;
  /** Missions en cours (attribuées, collectées, en transport, incident) */
  activeMissions: number;
  delivered: number;
  /** Livraisons ayant connu au moins un incident */
  incidents: number;
  /** Gains cumulés sur les livraisons remises (FCFA) */
  earnings: number;
}

/** Tableau de bord de l'entreprise (GET /companies/:id/stats). */
export interface CompanyStats {
  team: { size: number; approved: number; available: number };
  deliveries: {
    total: number;
    /** Les statuts sans livraison sont absents */
    byStatus: Record<string, number>;
    active: number;
    /** Livrées / (livrées + annulées) ; null tant qu'aucune n'est terminée */
    successRate: number | null;
    cancellationRate: number | null;
    /** Durée moyenne entre la collecte et la livraison */
    averageDeliveryMinutes: number | null;
  };
  earnings: { total: number };
  /** Triées : les plus actifs d'abord */
  couriers: CourierStats[];
}

/** Numéro sénégalais complet, comme l'exige le backend */
export const COMPANY_PHONE = /^\+221\d{9}$/;
