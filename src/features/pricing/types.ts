import type { TimeSlot } from "@/features/deliveries/types";

export interface Zone {
  id: string;
  name: string;
  isActive: boolean;
}

/** Un créneau proposé par une zone : horaires « HH:MM » (UTC, heure du Sénégal). */
export interface ZoneSlotOffer {
  slot: TimeSlot;
  startTime: string;
  endTime: string;
}

/** Créneaux proposés par une zone (route publique). */
export interface ZoneSlots {
  zoneId: string;
  slots: ZoneSlotOffer[];
}

/** Les trois créneaux standard, tant qu'aucune configuration n'existe. */
export const DEFAULT_ZONE_SLOTS: ZoneSlotOffer[] = [
  { slot: "MORNING", startTime: "08:00", endTime: "12:00" },
  { slot: "AFTERNOON", startTime: "12:00", endTime: "16:00" },
  { slot: "EVENING", startTime: "16:00", endTime: "20:00" },
];

/** « 08:00 » → « 08 h » (minutes seulement si elles comptent). */
const formatHour = (hhmm: string) => {
  const [hours, minutes] = hhmm.split(":");
  return minutes === "00" ? `${hours} h` : `${hours} h ${minutes}`;
};

/** Plage lisible d'un créneau : « 09 h – 11 h 30 ». */
export const formatSlotRange = (offer: Pick<ZoneSlotOffer, "startTime" | "endTime">) =>
  `${formatHour(offer.startTime)} – ${formatHour(offer.endTime)}`;

/** Libellés des créneaux, sans horaire : il varie selon la zone. */
export const SLOT_TITLES: Record<TimeSlot, string> = {
  MORNING: "Matin",
  AFTERNOON: "Après-midi",
  EVENING: "Soir",
};
