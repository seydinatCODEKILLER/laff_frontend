import { z } from "zod";
import { PHONE_MOBILE, normalizePhone } from "@/lib/validation";
import type { CashPayer, DeliveryMode, ParcelSize, TimeSlot } from "./types";

const SLOT_END_HOUR: Record<TimeSlot, number> = { MORNING: 12, AFTERNOON: 16, EVENING: 20 };

/** Date du jour au format YYYY-MM-DD (le Sénégal est à l'heure UTC) */
export const todayIso = () => new Date().toISOString().slice(0, 10);
export const tomorrowIso = () => new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);

export const deliverySchema = z
  .object({
    pickupPointId: z.string().min(1, "Choisissez un point de collecte"),
    destinationZoneId: z.string().min(1, "Choisissez la zone du destinataire"),
    recipientName: z.string().trim().min(1, "Nom requis").max(100, "100 caractères maximum"),
    recipientPhone: z
      .string()
      .trim()
      .transform(normalizePhone)
      .pipe(z.string().regex(PHONE_MOBILE, "Numéro mobile invalide. Exemple : 77 123 45 67")),
    dropoffAddress: z.string().trim().min(1, "Adresse requise").max(250, "250 caractères maximum"),
    parcelDescription: z
      .string()
      .trim()
      .min(1, "Décrivez le colis")
      .max(250, "250 caractères maximum"),
    parcelSize: z.enum(["SMALL", "MEDIUM", "LARGE"]),
    mode: z.enum(["STANDARD", "ECONOMY"]),
    scheduledDate: z.string(),
    slot: z.enum(["MORNING", "AFTERNOON", "EVENING"]).or(z.literal("")),
    instructions: z.string().trim().max(500, "500 caractères maximum"),
    cashPayer: z.enum(["RECIPIENT", "SHOP"]),
    // Position de remise sur la carte : facultative en rapide, obligatoire en
    // économique — sans elle, aucun regroupement n'est possible.
    latitude: z.number().min(-90).max(90).nullish(),
    longitude: z.number().min(-180).max(180).nullish(),
  })
  .superRefine((value, ctx) => {
    if (value.mode !== "ECONOMY") return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value.scheduledDate)) {
      ctx.addIssue({ code: "custom", path: ["scheduledDate"], message: "Choisissez une date" });
      return;
    }
    if (value.scheduledDate < todayIso()) {
      ctx.addIssue({ code: "custom", path: ["scheduledDate"], message: "Cette date est passée" });
      return;
    }
    if (!value.slot) {
      ctx.addIssue({ code: "custom", path: ["slot"], message: "Choisissez un créneau" });
      return;
    }
    // L'épingle de remise est indispensable au regroupement du mode économique
    if (value.latitude == null || value.longitude == null) {
      ctx.addIssue({
        code: "custom",
        path: ["latitude"],
        message: "Placez l'épingle sur la carte : indispensable pour regrouper les livraisons.",
      });
    }
    const end = new Date(`${value.scheduledDate}T${SLOT_END_HOUR[value.slot]}:00:00Z`);
    if (end <= new Date()) {
      ctx.addIssue({ code: "custom", path: ["slot"], message: "Ce créneau est déjà passé" });
    }
  });

export type DeliveryValues = z.output<typeof deliverySchema>;

export interface CreateDeliveryPayload {
  pickupPointId: string;
  destinationZoneId: string;
  recipientName: string;
  recipientPhone: string;
  dropoffAddress: string;
  latitude?: number;
  longitude?: number;
  parcelDescription: string;
  parcelSize: ParcelSize;
  mode: DeliveryMode;
  cashPayer: CashPayer;
  scheduledDate?: string;
  slot?: TimeSlot;
  instructions?: string;
}

/** Le backend refuse un créneau en mode rapide : on n'envoie que ce qui compte */
export function toCreatePayload(values: DeliveryValues): CreateDeliveryPayload {
  const { scheduledDate, slot, instructions, latitude, longitude, ...rest } = values;
  return {
    ...rest,
    ...(values.mode === "ECONOMY" && { scheduledDate, slot: slot as TimeSlot }),
    ...(instructions && { instructions }),
    ...(latitude != null && longitude != null && { latitude, longitude }),
  };
}