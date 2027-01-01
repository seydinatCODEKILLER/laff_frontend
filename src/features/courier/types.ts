import type { VehicleType } from "@/features/verification/types";

export type VerificationStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";

export interface CourierZone {
  id: string;
  name: string;
}

export interface CourierProfile {
  id: string;
  vehicleType: VehicleType;
  isAvailable: boolean;
  status: VerificationStatus;
  company: { id: string; name: string; phone: string } | null;
  zones: CourierZone[];
}

export type ParcelSize = "SMALL" | "MEDIUM" | "LARGE";
export type Slot = "MORNING" | "AFTERNOON" | "EVENING";
export type DeliveryMode = "STANDARD" | "ECONOMY";

/** Arrêt d'une tournée proposée (ordre du circuit inclus). */
export interface ProposalTourStop {
  reference: string;
  recipientName: string;
  dropoffAddress: string;
  parcelSize: ParcelSize;
  price: number;
}

/** Proposition de tournée (phase 2) : le circuit remplace la livraison. */
export interface ProposalTour {
  reference: string;
  scheduledDate: string;
  slot: Slot;
  distanceMeters: number | null;
  durationMinutes: number | null;
  pickupPoint: { address: string; label: string };
  deliveries: ProposalTourStop[];
}

/** Proposition en attente : le backend ne renvoie que ces champs de la livraison */
export interface Proposal {
  id: string;
  createdAt: string;
  /** Ajouté au backend (voir plus bas) ; à défaut on compte 30 min depuis la création */
  expiresAt?: string;
  delivery: {
    reference: string;
    pickupAddress: string;
    pickupLatitude: number | null;
    pickupLongitude: number | null;
    parcelSize: ParcelSize;
    mode: DeliveryMode;
    scheduledDate: string | null;
    slot: Slot | null;
    price: number;
    fromZone: { name: string };
    toZone: { name: string };
  };
  tour: ProposalTour | null;
}

export type MissionStatus = "ASSIGNED" | "PICKED_UP" | "IN_TRANSIT" | "INCIDENT";

export interface Mission {
  id: string;
  reference: string;
  status: MissionStatus;
  pickupAddress: string;
  pickupLatitude: number | null;
  pickupLongitude: number | null;
  recipientName: string;
  recipientPhone: string;
  dropoffAddress: string;
  latitude: number | null;
  longitude: number | null;
  parcelDescription: string;
  parcelSize: ParcelSize;
  instructions: string | null;
  mode: DeliveryMode;
  scheduledDate: string | null;
  slot: Slot | null;
  price: number;
  cashPayer: "SHOP" | "RECIPIENT";
  createdAt: string;
}

/** Corps de POST /couriers/me/missions/:id/status */
export interface MissionStatusInput {
  status: "PICKED_UP" | "IN_TRANSIT" | "DELIVERED";
  code?: string;
  cashCollected?: boolean;
}

export interface Invitation {
  createdAt: string;
  company: { id: string; name: string; phone: string };
}

export interface HistoryItem {
  id: string;
  reference: string;
  status: "DELIVERED" | "CANCELLED";
  price: number;
  courierEarning: number | null;
  createdAt: string;
  deliveredAt: string | null;
  fromZone: { name: string };
  toZone: { name: string };
}

export interface Earnings {
  deliveredCount: number;
  earnings: number;
  cashCollected: number;
  commissionDue: number;
  currency: "XOF";
}
