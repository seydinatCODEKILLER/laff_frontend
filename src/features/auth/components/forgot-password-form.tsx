/* eslint-disable react/no-unescaped-entities */
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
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
import { ROUTES } from "@/config/routes";
import { forgotPasswordSchema, type ForgotPasswordValues } from "../schemas";
import { useForgotPassword } from "../queries";
import { asApiError } from "@/lib/api/errors";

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
    <Card>
      <CardHeader>
        <CardTitle>Mot de passe oublié</CardTitle>
        <CardDescription>
          Saisissez l'adresse e-mail de votre compte. Un code vous sera envoyé si elle a été
          vérifiée.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="space-y-4">
          <FormError error={asApiError(forgot.error)} />
          <FormField label="Adresse e-mail" htmlFor="email" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
          </FormField>
        </CardContent>
        <CardFooter className="flex-col gap-3">
          <Button type="submit" className="w-full" disabled={forgot.isPending}>
            {forgot.isPending ? "Envoi…" : "Recevoir un code"}
          </Button>
          <div className="flex w-full justify-between text-sm">
            <button
              type="button"
              onClick={onHaveCode}
              className="text-muted-foreground underline-offset-4 hover:underline"
            >
              J'ai déjà un code
            </button>
            <Link
              href={ROUTES.login}
              className="text-muted-foreground underline-offset-4 hover:underline"
            >
              Retour à la connexion
            </Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
