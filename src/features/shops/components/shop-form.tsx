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
import { diffShop } from "../diff";
import { useCreateShop, useUpdateShop } from "../queries";
import { shopSchema, type ShopValues } from "../schemas";
import type { Shop } from "../types";

interface ShopFormProps {
  shop?: Shop;
  readOnly?: boolean;
}

export function ShopForm({ shop, readOnly = false }: ShopFormProps) {
  const router = useRouter();
  const create = useCreateShop();
  const update = useUpdateShop();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(shopSchema),
    defaultValues: { name: shop?.name ?? "", phone: shop?.phone ?? "" },
  });
  const busy = create.isPending || update.isPending || create.isSuccess;

  function onSubmit(values: ShopValues) {
    if (!shop) {
      create.mutate(values, {
        onSuccess: (created) => {
          toast.success("Boutique créée");
          router.push(`${ROUTES.merchant}/shops/${created.id}`);
          router.refresh();
        },
      });
      return;
    }

    const changes = diffShop(shop, values);
    if (Object.keys(changes).length === 0) {
      toast.info("Aucune modification à enregistrer");
      return;
    }
    update.mutate(
      { shopId: shop.id, changes },
      {
        onSuccess: (updated) => {
          reset({ name: updated.name, phone: updated.phone });
          toast.success("Boutique mise à jour");
          router.refresh();
        },
      },
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{shop ? "Informations" : "Nouvelle boutique"}</CardTitle>
        <CardDescription>
          {readOnly
            ? "Seul le propriétaire peut modifier ces informations."
            : "Ces informations sont vérifiées par LAFF avant la validation de la boutique."}
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="space-y-4">
          <FormError error={asApiError(create.error ?? update.error)} />
          <FormField label="Nom de la boutique" htmlFor="name" error={errors.name?.message}>
            <Input
              id="name"
              disabled={readOnly}
              aria-invalid={!!errors.name}
              {...register("name")}
            />
          </FormField>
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
              disabled={readOnly}
              aria-invalid={!!errors.phone}
              {...register("phone")}
            />
          </FormField>
        </CardContent>
        {!readOnly && (
          <CardFooter>
            <Button type="submit" disabled={busy}>
              {busy ? "Enregistrement…" : shop ? "Enregistrer" : "Créer la boutique"}
            </Button>
          </CardFooter>
        )}
      </form>
    </Card>
  );
}
