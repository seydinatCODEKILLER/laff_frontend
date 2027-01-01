import type { Slot, TourStatus } from "./types";

export const TOUR_STATUS_LABELS: Record<TourStatus, string> = {
  DRAFT: "Brouillon",
  PLANNED: "Planifiée",
  IN_PROGRESS: "En cours",
  COMPLETED: "Terminée",
  CANCELLED: "Annulée",
};

/** Ton de badge par statut, cohérent avec les livraisons. */
export const TOUR_STATUS_TONES: Record<TourStatus, string> = {
  DRAFT: "bg-muted text-muted-foreground",
  PLANNED: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  IN_PROGRESS: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
  COMPLETED: "bg-success/10 text-success",
  CANCELLED: "bg-muted text-muted-foreground",
};

export const SLOT_OPTIONS: { value: Slot; label: string; hint: string }[] = [
  { value: "MORNING", label: "Matin", hint: "08 h – 12 h" },
  { value: "AFTERNOON", label: "Après-midi", hint: "12 h – 16 h" },
  { value: "EVENING", label: "Soir", hint: "16 h – 20 h" },
];

const VEHICLE_ORDER = ["BICYCLE", "MOTORBIKE", "CAR", "VAN", "TRUCK"] as const;

export const VEHICLE_OPTIONS = VEHICLE_ORDER.map((value) => ({
  value,
  label: vehicleLabel(value),
}));

function vehicleLabel(vehicle: (typeof VEHICLE_ORDER)[number]): string {
  const labels = {
    BICYCLE: "Vélo",
    MOTORBIKE: "Moto",
    CAR: "Voiture",
    VAN: "Fourgon",
    TRUCK: "Camion",
  } as const;
  return labels[vehicle];
}

/** Distance lisible : « 3,4 km ». */
export const formatDistance = (meters: number) =>
  `${(meters / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} km`;

export const formatMinutes = (minutes: number) => {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${String(rest).padStart(2, "0")}`;
};