"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { ROLE_HOME, ROUTES, safeRedirectPath } from "@/config/routes";
import { loginSchema, type LoginValues } from "../schemas";
import { useLogin } from "../queries";
import { asApiError } from "@/lib/api/errors";

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { phone: "", password: "" } });
  const busy = login.isPending || login.isSuccess;

  function onSubmit(values: LoginValues) {
    login.mutate(values, {
      onSuccess: (user) => {
        router.replace(safeRedirectPath(next) ?? ROLE_HOME[user.role]);
        router.refresh();
      },
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Connexion</CardTitle>
        <CardDescription>Accédez à votre espace LAFF.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="space-y-4">
          <FormError error={asApiError(login.error)} />
          <FormField
            label="Téléphone"
            htmlFor="phone"
            error={errors.phone?.message}
            hint="Exemple : 77 123 45 67"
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
          <FormField label="Mot de passe" htmlFor="password" error={errors.password?.message}>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
          </FormField>
          <div className="text-right text-sm">
            <Link
              href={ROUTES.forgotPassword}
              className="text-muted-foreground underline-offset-4 hover:underline"
            >
              Mot de passe oublié ?
            </Link>
          </div>
        </CardContent>
        <CardFooter className="flex-col gap-3">
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Connexion…" : "Se connecter"}
          </Button>
          <p className="text-sm text-muted-foreground">
            Pas encore de compte ?{" "}
            <Link
              href={ROUTES.register}
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Créer un compte
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
