"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormError } from "@/components/shared/form-error";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROLE_LABELS } from "@/config/roles";
import { asApiError } from "@/lib/api/errors";
import type { SessionUser } from "@/lib/auth/types";
import { diffProfile } from "../profile";
import { useUpdateProfile } from "../queries";
import { profileSchema, type ProfileValues } from "../schemas";

export function ProfileForm({ user }: { user: SessionUser }) {
  const router = useRouter();
  const update = useUpdateProfile();
  const reduceMotion = useReducedMotion();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName: user.firstName, lastName: user.lastName, email: user.email ?? "" },
  });

  function onSubmit(values: ProfileValues) {
    update.reset();

    if (user.email && values.email === "") {
      setError("email", { message: "L'adresse e-mail peut être modifiée, pas supprimée" });
      return;
    }

    const changes = diffProfile(user, values);
    if (Object.keys(changes).length === 0) {
      toast.info("Aucune modification à enregistrer");
      return;
    }

    update.mutate(changes, {
      onSuccess: (updated) => {
        reset({
          firstName: updated.firstName,
          lastName: updated.lastName,
          email: updated.email ?? "",
        });
        toast.success(
          changes.email
            ? "Profil mis à jour. Vérifiez votre nouvelle adresse e-mail."
            : "Profil mis à jour",
        );
        router.refresh();
      },
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <FormError error={asApiError(update.error)} />

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Prénom" htmlFor="firstName" error={errors.firstName?.message}>
          <Input
            id="firstName"
            autoComplete="given-name"
            className="h-10 px-3"
            aria-invalid={!!errors.firstName}
            {...register("firstName")}
          />
        </FormField>
        <FormField label="Nom" htmlFor="lastName" error={errors.lastName?.message}>
          <Input
            id="lastName"
            autoComplete="family-name"
            className="h-10 px-3"
            aria-invalid={!!errors.lastName}
            {...register("lastName")}
          />
        </FormField>
      </div>

      <FormField
        label="Adresse e-mail"
        htmlFor="email"
        error={errors.email?.message}
        hint="Changer d'adresse oblige à la vérifier de nouveau."
      >
        <Input
          id="email"
          type="email"
          autoComplete="email"
          className="h-10 px-3"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
      </FormField>

      <dl className="divide-y rounded-xl border bg-card text-sm">
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <dt className="text-muted-foreground">Téléphone</dt>
          <dd className="flex items-center gap-2 font-medium">
            {user.phone}
            <Lock className="size-3.5 text-muted-foreground" aria-label="Non modifiable" />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <dt className="text-muted-foreground">Profil</dt>
          <dd className="font-medium">{ROLE_LABELS[user.role]}</dd>
        </div>
      </dl>

      <AnimatePresence>
        {isDirty && (
          <motion.div
            role="region"
            aria-label="Enregistrer les modifications"
            initial={reduceMotion ? false : { y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { y: 24, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
            className="fixed bottom-5 left-1/2 z-20 w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 md:left-[calc(50%+8rem)]"
          >
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-primary py-2.5 pr-2.5 pl-5 text-primary-foreground shadow-[0_18px_40px_-12px_rgba(15,27,45,0.6)]">
              <p className="text-sm font-medium">
                <span className="sm:hidden">Non enregistré</span>
                <span className="hidden sm:inline">Modifications non enregistrées</span>
              </p>
              <div className="flex gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  className="text-primary-foreground hover:bg-white/10 hover:text-primary-foreground"
                  onClick={() => reset()}
                  disabled={update.isPending}
                >
                  Annuler
                </Button>
                <Button type="submit" variant="brand" size="lg" disabled={update.isPending}>
                  {update.isPending ? "Enregistrement…" : "Enregistrer"}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}
