"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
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
import { asApiError } from "@/lib/api/errors";
import { resetPasswordSchema, type ResetPasswordValues } from "../schemas";
import { useResetPassword } from "../queries";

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

  function onSubmit(values: ResetPasswordValues) {
    reset.mutate(values, {
      onSuccess: () => {
        toast.success("Mot de passe modifié. Vous pouvez vous connecter.");
        router.replace(ROUTES.login);
      },
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nouveau mot de passe</CardTitle>
        <CardDescription>
          Saisissez le code reçu par e-mail. Il est valable 10 minutes.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="space-y-4">
          <FormError error={asApiError(reset.error)} />
          <FormField label="Adresse e-mail" htmlFor="email" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
          </FormField>
          <FormField label="Code à 6 chiffres" htmlFor="code" error={errors.code?.message}>
            <Input
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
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
          <Button type="submit" className="w-full" disabled={reset.isPending}>
            {reset.isPending ? "Modification…" : "Modifier le mot de passe"}
          </Button>
          <button
            type="button"
            onClick={onBack}
            className="text-sm text-muted-foreground underline-offset-4 hover:underline"
          >
            Recevoir un nouveau code
          </button>
        </CardFooter>
      </form>
    </Card>
  );
}
