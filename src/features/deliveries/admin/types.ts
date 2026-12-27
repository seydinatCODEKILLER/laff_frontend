import type { VehicleType } from "@/features/verification/types";

export interface CourierCandidate {
  id: string;
  vehicleType: VehicleType;
  user: { firstName: string; lastName: string; phone: string };
}

export interface CompanyCandidate {
  id: string;
  name: string;
  phone: string;
}

/** Partenaires validés, disponibles et présents dans la zone de collecte */
export interface Candidates {
  couriers: CourierCandidate[];
  companies: CompanyCandidate[];
}

/** Une proposition vise un livreur ou une société, jamais les deux */
export type ProposalTarget = { courierId: string } | { companyId: string };
