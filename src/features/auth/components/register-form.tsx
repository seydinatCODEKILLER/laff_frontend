"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormError } from "@/components/shared/form-error";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ROLE_HOME, ROUTES } from "@/config/routes";
import { browserApi } from "@/lib/api/browser";
import { ApiError, isApiError } from "@/lib/api/errors";
import type { SessionUser } from "@/lib/auth/types";
import { registerSchema, type RegisterValues } from "../schemas";

// Le profil « Client » reviendra quand son espace existera
const ROLE_OPTIONS = [
  {
    value: "MERCHANT",
    title: "Commerçant",
    description: "J'ai une boutique et je veux faire livrer mes commandes.",
  },
  {
    value: "COURIER",
    title: "Livreur",
    description: "Je livre à moto ou en voiture et je veux des missions.",
  },
  {
    value: "DELIVERY_COMPANY",
    title: "Entreprise de livraison",
    description: "Je gère une équipe de livreurs.",
  },
] as const;

export function RegisterForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<ApiError | null>(null);
  const [redirecting, setRedirecting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterValues) {
    setServerError(null);
    try {
      // On n'envoie jamais la confirmation du mot de passe : le backend la refuserait
      const { data } = await browserApi.post<SessionUser>("/auth/register", {
        firstName: values.firstName,
        lastName: values.lastName,
        phone: values.phone,
        email: values.email || undefined,
        role: values.role,
        password: values.password,
      });
      queryClient.clear();
      setRedirecting(true);
      router.replace(ROLE_HOME[data.role]);
      router.refresh();
    } catch (error) {
      setServerError(
        isApiError(error)
          ? error
          : new ApiError(500, "UNKNOWN_ERROR", "Une erreur inattendue est survenue"),
      );
    }
  }

  const busy = isSubmitting || redirecting;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Créer un compte</CardTitle>
        <CardDescription>Rejoignez le réseau de livraison LAFF.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="space-y-4">
          <FormError error={serverError} />

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Je suis…</legend>
            <div className="grid gap-2">
              {ROLE_OPTIONS.map((option) => (
                <label key={option.value} className="cursor-pointer">
                  <input
                    type="radio"
                    value={option.value}
                    className="peer sr-only"
                    {...register("role")}
                  />
                  <div className="rounded-lg border p-3 transition peer-checked:border-primary peer-checked:ring-2 peer-checked:ring-primary/30 peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                    <p className="text-sm font-medium">{option.title}</p>
                    <p className="text-xs text-muted-foreground">{option.description}</p>
                  </div>
                </label>
              ))}
            </div>
            {errors.role && (
              <p role="alert" className="text-xs text-destructive">
                {errors.role.message}
              </p>
            )}
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Prénom" htmlFor="firstName" error={errors.firstName?.message}>
              <Input
                id="firstName"
                autoComplete="given-name"
                aria-invalid={!!errors.firstName}
                {...register("firstName")}
              />
            </FormField>
            <FormField label="Nom" htmlFor="lastName" error={errors.lastName?.message}>
              <Input
                id="lastName"
                autoComplete="family-name"
                aria-invalid={!!errors.lastName}
                {...register("lastName")}
              />
            </FormField>
          </div>

          <FormField
            label="Téléphone"
            htmlFor="phone"
            error={errors.phone?.message}
            hint="Numéro mobile. Exemple : 77 123 45 67"
          >
            <Input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              aria-invalid={!!errors.phone}
              {...register("phone")}
            />
          </FormField>

          <FormField
            label="E-mail (facultatif)"
            htmlFor="email"
            error={errors.email?.message}
            hint="Nécessaire pour réinitialiser votre mot de passe et recevoir des notifications."
          >
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
          </FormField>

          <FormField
            label="Mot de passe"
            htmlFor="password"
            error={errors.password?.message}
            hint="8 caractères minimum"
          >
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
          </FormField>
          <FormField
            label="Confirmer le mot de passe"
            htmlFor="confirmPassword"
            error={errors.confirmPassword?.message}
          >
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.confirmPassword}
              {...register("confirmPassword")}
            />
          </FormField>
        </CardContent>
        <CardFooter className="flex-col gap-3">
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Création du compte…" : "Créer mon compte"}
          </Button>
          <p className="text-sm text-muted-foreground">
            Déjà inscrit ?{" "}
            <Link
              href={ROUTES.login}
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Se connecter
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
