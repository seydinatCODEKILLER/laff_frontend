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

/** Numéro sénégalais complet, comme l'exige le backend */
export const COMPANY_PHONE = /^\+221\d{9}$/;
