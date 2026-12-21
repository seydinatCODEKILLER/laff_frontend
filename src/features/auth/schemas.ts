import { z } from "zod";
import { REGISTRABLE_ROLES } from "@/config/roles";
import { PHONE_MOBILE, normalizePhone } from "@/lib/validation";

const phone = z
  .string()
  .trim()
  .transform(normalizePhone)
  .pipe(z.string().regex(PHONE_MOBILE, "Numéro invalide. Exemple : 77 123 45 67"));

const newPassword = z.string().min(8, "8 caractères minimum").max(128, "128 caractères maximum");
const emailField = z.string().trim().pipe(z.email("Adresse e-mail invalide"));

export const forgotPasswordSchema = z.object({ email: emailField });

export const resetPasswordSchema = z
  .object({
    email: emailField,
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Le code contient 6 chiffres"),
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les mots de passe ne correspondent pas",
  });

export const loginSchema = z.object({
  phone,
  password: z.string().min(1, "Mot de passe requis"),
});

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(1, "Prénom requis"),
    lastName: z.string().trim().min(1, "Nom requis"),
    phone,
    email: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || z.email().safeParse(value).success,
        "Adresse e-mail invalide",
      ),
    role: z.enum(REGISTRABLE_ROLES, { error: "Choisissez un profil" }),
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les mots de passe ne correspondent pas",
  });

export type LoginValues = z.output<typeof loginSchema>;
export type RegisterValues = z.output<typeof registerSchema>;
export type ForgotPasswordValues = z.output<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.output<typeof resetPasswordSchema>;