"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { FormError } from "@/components/shared/form-error";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROLE_HOME, ROUTES, safeRedirectPath } from "@/config/routes";
import { loginSchema, type LoginValues } from "../schemas";
import { useLogin } from "../queries";
import { asApiError } from "@/lib/api/errors";
import { PasswordInput } from "./password-input";

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { phone: "", password: "" } });
  const busy = login.isPending || login.isSuccess;
  const apiError = asApiError(login.error);

  function onSubmit(values: LoginValues) {
    login.mutate(values, {
      onSuccess: (user) => {
        router.replace(safeRedirectPath(next) ?? ROLE_HOME[user.role]);
        router.refresh();
      },
    });
  }

  return (
    <div>
      <h1 className="font-heading text-4xl font-extrabold tracking-tight font-stretch-94%">
        Connexion
      </h1>
      <p className="mt-2 text-muted-foreground">Accédez à votre espace LAFF.</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
        <AnimatePresence initial={false}>
          {apiError && (
            <motion.div
              key="api-error"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <FormError error={apiError} />
            </motion.div>
          )}
        </AnimatePresence>

        <FormField
          label="Téléphone"
          htmlFor="phone"
          error={errors.phone?.message}
          hint="Exemple : 77 123 45 67"
        >
          <Input
            id="phone"
            type="tel"
            placeholder="77 123 45 67"
            inputMode="tel"
            autoComplete="tel"
            className="h-11 px-3.5"
            aria-invalid={!!errors.phone}
            {...register("phone")}
          />
        </FormField>
        <FormField label="Mot de passe" htmlFor="password" error={errors.password?.message}>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="••••••••"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
        </FormField>

        <div className="text-right text-sm">
          <Link
            href={ROUTES.forgotPassword}
            className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Mot de passe oublié ?
          </Link>
        </div>

        <Button type="submit" size="xl" className="w-full" disabled={busy}>
          {busy ? "Connexion…" : "Se connecter"}
        </Button>
      </form>

      <p className="mt-8 text-sm text-muted-foreground">
        Pas encore de compte ?{" "}
        <Link
          href={ROUTES.register}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Créer un compte
        </Link>
      </p>
    </div>
  );
}
