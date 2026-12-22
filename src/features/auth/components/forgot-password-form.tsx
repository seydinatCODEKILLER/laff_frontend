"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { FormError } from "@/components/shared/form-error";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/config/routes";
import { asApiError } from "@/lib/api/errors";
import { useForgotPassword } from "../queries";
import { forgotPasswordSchema, type ForgotPasswordValues } from "../schemas";

interface ForgotPasswordFormProps {
  onSent: (email: string) => void;
  onHaveCode: () => void;
}

export function ForgotPasswordForm({ onSent, onHaveCode }: ForgotPasswordFormProps) {
  const forgot = useForgotPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });

  function onSubmit(values: ForgotPasswordValues) {
    forgot.mutate(values, { onSuccess: () => onSent(values.email) });
  }

  return (
    <div>
      <Link
        href={ROUTES.login}
        className="-ml-1 inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Retour à la connexion
      </Link>

      <h1 className="mt-8 font-heading text-4xl leading-[1.05] font-extrabold tracking-tight text-balance font-stretch-94%">
        Mot de passe oublié ?
      </h1>
      <p className="mt-3 text-muted-foreground">
        Saisissez l&apos;adresse e-mail de votre compte. Si elle a été vérifiée, nous vous envoyons
        un code pour choisir un nouveau mot de passe.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
        <FormError error={asApiError(forgot.error)} />
        <FormField label="Adresse e-mail" htmlFor="email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            autoFocus
            className="h-11 px-3.5"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
        </FormField>

        <Button type="submit" size="xl" className="w-full" disabled={forgot.isPending}>
          {forgot.isPending ? "Envoi…" : "Recevoir un code"}
        </Button>
      </form>

      <p className="mt-8 text-sm text-muted-foreground">
        Vous avez déjà reçu un code ?{" "}
        <button
          type="button"
          onClick={onHaveCode}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Saisir mon code
        </button>
      </p>
    </div>
  );
}
