import type { VehicleType } from "@/features/verification/types";

/**
 * Miroir des constantes du moteur de regroupement (backend,
 * src/modules/tours/grouping/capacity.ts). Le backend reste la seule
 * autorité : ces valeurs ne servent qu'à filtrer l'affichage.
 */
export const PARCEL_WEIGHT: Record<"SMALL" | "MEDIUM" | "LARGE", number> = {
  SMALL: 1,
  MEDIUM: 2,
  LARGE: 4,
};

export const VEHICLE_CAPACITY: Record<VehicleType, number> = {
  BICYCLE: 6,
  MOTORBIKE: 10,
  CAR: 20,
  VAN: 40,
  TRUCK: 80,
};

export const VEHICLE_MAX_STOPS: Record<VehicleType, number> = {
  BICYCLE: 4,
  MOTORBIKE: 6,
  CAR: 8,
  VAN: 12,
  TRUCK: 20,
};

/** Ce véhicule peut-il porter ce volume avec ce nombre d'arrêts ? */
export function vehicleCanCarry(vehicle: VehicleType, volumeUnits: number, stops: number): boolean {
  return volumeUnits <= VEHICLE_CAPACITY[vehicle] && stops <= VEHICLE_MAX_STOPS[vehicle];
}
