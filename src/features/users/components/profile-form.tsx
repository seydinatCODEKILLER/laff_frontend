"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormError } from "@/components/shared/form-error";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ROLE_LABELS } from "@/config/roles";
import type { SessionUser } from "@/lib/auth/types";
import { profileSchema, type ProfileValues } from "../schemas";
import { diffProfile } from "../profile";
import { useUpdateProfile } from "../queries";
import { asApiError } from "@/lib/api/errors";

export function ProfileForm({ user }: { user: SessionUser }) {
const router = useRouter();
const update = useUpdateProfile();
const {
  register,
  handleSubmit,
  reset,
  setError,
  formState: { errors },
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
      reset({ firstName: updated.firstName, lastName: updated.lastName, email: updated.email ?? "" });
      toast.success(
        changes.email ? "Profil mis à jour. Vérifiez votre nouvelle adresse e-mail." : "Profil mis à jour",
      );
      router.refresh();
    },
  });
}

  return (
    <Card>
      <CardHeader>
        <CardTitle>Informations</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="space-y-4">
          <FormError error={asApiError(update.error)}/>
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
            label="E-mail"
            htmlFor="email"
            error={errors.email?.message}
            hint="Changer d'adresse oblige à la vérifier de nouveau."
          >
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Téléphone" htmlFor="phone" hint="Non modifiable">
              <Input id="phone" value={user.phone} disabled readOnly />
            </FormField>
            <FormField label="Profil" htmlFor="role">
              <Input id="role" value={ROLE_LABELS[user.role]} disabled readOnly />
            </FormField>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={update.isPending}>
            {update.isPending ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
