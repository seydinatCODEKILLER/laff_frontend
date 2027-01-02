import type { VehicleType } from "@/features/verification/types";

export type TourStatus = "DRAFT" | "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
export type Slot = "MORNING" | "AFTERNOON" | "EVENING";

/** Ligne de tournée dans la liste administrateur. */
export interface TourSummary {
  id: string;
  reference: string;
  status: TourStatus;
  scheduledDate: string;
  slot: Slot;
  distanceMeters: number | null;
  durationMinutes: number | null;
  createdAt: string;
  pickupPoint: { label: string; shop: { name: string } };
  courier: { user: { firstName: string; lastName: string } } | null;
  _count: { deliveries: number };
}

/** Un arrêt de tournée (détail administrateur). */
export interface TourStop {
  id: string;
  reference: string;
  recipientName: string;
  recipientPhone: string;
  dropoffAddress: string;
  parcelSize: "SMALL" | "MEDIUM" | "LARGE";
  price: number;
  status: string;
}

/** Détail d'une tournée. */
export interface TourDetail {
  id: string;
  reference: string;
  status: TourStatus;
  scheduledDate: string;
  slot: Slot;
  distanceMeters: number | null;
  durationMinutes: number | null;
  courierId: string | null;
  createdAt: string;
  pickupPoint: {
    id: string;
    label: string;
    address: string;
    latitude: number | null;
    longitude: number | null;
    shop: { id: string; name: string };
  };
  courier: { user: { firstName: string; lastName: string } } | null;
  deliveries: TourStop[];
}

/** Point de collecte du formulaire de suggestions. */
export interface PickupPointOption {
  id: string;
  label: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  shop: { name: string };
}

/** Suggestion du moteur de regroupement. */
export interface TourSuggestion {
  stops: {
    id: string;
    reference: string;
    recipientName: string;
    dropoffAddress: string;
    parcelSize: "SMALL" | "MEDIUM" | "LARGE";
    position: number;
  }[];
  volumeUnits: number;
  distanceMeters: number;
  durationMinutes: number;
  minVehicle: VehicleType | null;
  window: { start: string; end: string };
  windowMinutes: number;
}

export interface SuggestionsResponse {
  pickupPoint: PickupPointOption;
  date: string;
  slot: Slot;
  vehicle: VehicleType;
  slotWindowMinutes: number;
  poolSize: number;
  tours: TourSuggestion[];
  leftovers: {
    delivery: { id: string; reference: string; dropoffAddress: string };
    reason: "NO_GROUP" | "CAPACITY" | "DURATION";
  }[];
}

/** Candidats à l'attribution d'une tournée. */
export interface TourCandidates {
  tour: { id: string; stops: number; volumeUnits: number };
  couriers: {
    id: string;
    vehicleType: VehicleType;
    user: { firstName: string; lastName: string; phone: string };
  }[];
  companies: { id: string; name: string; phone: string }[];
}

/** Un arrêt de tournée, côté exécution : une mission complète et actionnable.
 *  Livré et annulé inclus : les arrêts aboutis restent dans le circuit. */
export interface TourExecutionStop {
  id: string;
  reference: string;
  status:
    | "ASSIGNED"
    | "PICKED_UP"
    | "IN_TRANSIT"
    | "DELIVERED"
    | "CANCELLED"
    | "INCIDENT";
  recipientName: string;
  recipientPhone: string;
  dropoffAddress: string;
  latitude: number | null;
  longitude: number | null;
  pickupAddress: string;
  pickupLatitude: number | null;
  pickupLongitude: number | null;
  parcelDescription: string;
  parcelSize: "SMALL" | "MEDIUM" | "LARGE";
  instructions: string | null;
  mode: "STANDARD" | "ECONOMY";
  scheduledDate: string | null;
  slot: Slot | null;
  price: number;
  cashPayer: "SHOP" | "RECIPIENT";
  createdAt: string;
  tourStopOrder: number;
}

/** Base commune des vues d'exécution (livreur et entreprise). */
export interface TourExecutionBase {
  id: string;
  reference: string;
  status: TourStatus;
  scheduledDate: string;
  slot: Slot;
  distanceMeters: number | null;
  durationMinutes: number | null;
  pickupPoint: {
    id: string;
    label: string;
    address: string;
    latitude: number | null;
    longitude: number | null;
    shop: { name: string };
  };
  deliveries: TourExecutionStop[];
}

/** Tournée active du livreur connecté. */
export type CourierTour = TourExecutionBase;

/** Tournée active d'un livreur de l'équipe, vue par le gestionnaire. */
export interface CompanyTour extends TourExecutionBase {
  courier: { id: string; user: { firstName: string; lastName: string; phone: string } };
}