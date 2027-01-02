import type { TimeSlot } from "@/features/deliveries/types";

export interface AdminZone {
  id: string;
  name: string;
  isActive: boolean;
}

/** Un tarif vaut dans les deux sens : le backend range les deux zones par ordre d'identifiant */
export interface Tariff {
  id: string;
  zoneAId: string;
  zoneBId: string;
  standardPrice: number;
  economyPrice: number;
  updatedAt: string;
}

/** Vue administrateur d'un créneau de zone : proposé, et avec quels horaires. */
export interface ZoneSlotConfigView {
  slot: TimeSlot;
  startTime: string;
  endTime: string;
  enabled: boolean;
}

/** Configuration des créneaux d'une zone (vue administrateur). */
export interface ZoneSlotsConfig {
  zoneId: string;
  /** Une zone sans configuration applique les trois créneaux standard. */
  custom: boolean;
  slots: ZoneSlotConfigView[];
}