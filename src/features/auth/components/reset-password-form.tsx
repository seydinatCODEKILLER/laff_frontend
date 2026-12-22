"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormError } from "@/components/shared/form-error";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/config/routes";
import { asApiError } from "@/lib/api/errors";
import { useResetPassword } from "../queries";
import { resetPasswordSchema, type ResetPasswordValues } from "../schemas";
import { PasswordInput } from "./password-input";

interface ResetPasswordFormProps {
  defaultEmail: string;
  onBack: () => void;
}

export function ResetPasswordForm({ defaultEmail, onBack }: ResetPasswordFormProps) {
  const router = useRouter();
  const reset = useResetPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: defaultEmail, code: "", password: "", confirmPassword: "" },
  });
  const emailKnown = defaultEmail !== "";

  function onSubmit(values: ResetPasswordValues) {
    reset.mutate(values, {
      onSuccess: () => {
        toast.success("Mot de passe modifié. Vous pouvez vous connecter.");
        router.replace(ROUTES.login);
      },
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="-ml-1 inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {emailKnown ? "Changer d'adresse ou renvoyer le code" : "Recevoir un code"}
      </button>

      <h1 className="mt-8 font-heading text-4xl leading-[1.05] font-extrabold tracking-tight text-balance font-stretch-94%">
        Nouveau mot de passe
      </h1>
      <p className="mt-3 text-muted-foreground">
        {emailKnown ? (
          <>
            Si un compte est associé à{" "}
            <span className="font-medium text-foreground">{defaultEmail}</span>, un code vient
            d&apos;y être envoyé. Il est valable 10 minutes.
          </>
        ) : (
          <>Saisissez le code reçu par e-mail. Il est valable 10 minutes.</>
        )}
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
        <FormError error={asApiError(reset.error)} />

        {emailKnown ? (
          <input type="hidden" {...register("email")} />
        ) : (
          <FormField label="Adresse e-mail" htmlFor="email" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              className="h-11 px-3.5"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
          </FormField>
        )}

        <FormField label="Code à 6 chiffres" htmlFor="code" error={errors.code?.message}>
          <Input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            autoFocus={emailKnown}
            placeholder="······"
            className="h-14 pl-[0.4em] text-center font-heading text-3xl font-bold tracking-[0.4em] placeholder:tracking-[0.4em] md:text-3xl"
            aria-invalid={!!errors.code}
            {...register("code")}
          />
        </FormField>

        <FormField
          label="Nouveau mot de passe"
          htmlFor="password"
          error={errors.password?.message}
          hint="8 caractères minimum"
        >
          <PasswordInput
            id="password"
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
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            {...register("confirmPassword")}
          />
        </FormField>

        <Button type="submit" size="xl" className="w-full" disabled={reset.isPending}>
          {reset.isPending ? "Modification…" : "Modifier le mot de passe"}
        </Button>
      </form>
    </div>
  );
}
