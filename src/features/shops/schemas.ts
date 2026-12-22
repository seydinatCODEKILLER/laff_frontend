import { z } from "zod";
import { PHONE_ANY, normalizePhone } from "@/lib/validation";

export const shopSchema = z.object({
  name: z.string().trim().min(1, "Nom requis").max(100, "100 caractères maximum"),
  phone: z
    .string()
    .trim()
    .transform(normalizePhone)
    .pipe(z.string().regex(PHONE_ANY, "Numéro invalide. Exemple : 77 123 45 67 ou 33 123 45 67")),
});

export const pickupPointSchema = z.object({
  label: z.string().trim().min(1, "Nom requis").max(100, "100 caractères maximum"),
  address: z.string().trim().min(1, "Adresse requise").max(250, "250 caractères maximum"),
  zoneId: z.string().min(1, "Choisissez une zone"),
});

export type ShopValues = z.output<typeof shopSchema>;
export type PickupPointValues = z.output<typeof pickupPointSchema>;
