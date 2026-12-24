import { z } from "zod";

export const zoneSchema = z.object({
  name: z.string().trim().min(1, "Nom requis").max(100, "100 caractères maximum"),
});
export type ZoneValues = z.output<typeof zoneSchema>;

/** Accepte « 1500 » et « 1 500 », refuse les virgules et les négatifs */
const price = z
  .string()
  .trim()
  .min(1, "Prix requis")
  .transform((value) => value.replace(/\s/g, ""))
  .pipe(z.string().regex(/^\d{1,7}$/, "Nombre entier, sans virgule").transform(Number));

export const tariffSchema = z
  .object({ standardPrice: price, economyPrice: price })
  .refine((value) => value.economyPrice <= value.standardPrice, {
    path: ["economyPrice"],
    message: "Doit être inférieur ou égal au tarif rapide",
  });
export type TariffValues = z.output<typeof tariffSchema>;