/* eslint-disable react/no-unescaped-entities */
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormError } from "@/components/shared/form-error";
import { FormField } from "@/components/shared/form-field";
import { NativeSelect } from "@/components/shared/native-select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { Zone } from "@/features/pricing/types";
import { asApiError } from "@/lib/api/errors";
import { diffPickupPoint } from "../diff";
import { useCreatePickupPoint, useUpdatePickupPoint } from "../queries";
import { pickupPointSchema, type PickupPointValues } from "../schemas";
import type { PickupPoint } from "../types";

interface PickupPointDialogProps {
  shopId: string;
  point: PickupPoint | null;
  zones: Zone[];
  onClose: () => void;
}

export function PickupPointDialog({ shopId, point, zones, onClose }: PickupPointDialogProps) {
  const router = useRouter();
  const create = useCreatePickupPoint();
  const update = useUpdatePickupPoint();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(pickupPointSchema),
    defaultValues: {
      label: point?.label ?? "",
      address: point?.address ?? "",
      zoneId: point?.zoneId ?? "",
    },
  });
  const pending = create.isPending || update.isPending;

  function done(message: string) {
    toast.success(message);
    onClose();
    router.refresh();
  }

  function onSubmit(values: PickupPointValues) {
    if (!point) {
      create.mutate({ shopId, values }, { onSuccess: () => done("Point de collecte ajouté") });
      return;
    }
    const changes = diffPickupPoint(point, values);
    if (Object.keys(changes).length === 0) {
      onClose();
      return;
    }
    update.mutate(
      { shopId, pointId: point.id, changes },
      { onSuccess: () => done("Point de collecte modifié") },
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {point ? "Modifier le point de collecte" : "Nouveau point de collecte"}
          </DialogTitle>
          <DialogDescription>
            C'est l'endroit où le livreur récupère les colis. Sa zone détermine le prix de la
            livraison.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <FormError error={asApiError(create.error ?? update.error)} />
          <FormField
            label="Nom"
            htmlFor="label"
            error={errors.label?.message}
            hint="Exemple : Dépôt principal"
          >
            <Input id="label" aria-invalid={!!errors.label} {...register("label")} />
          </FormField>
          <FormField label="Adresse" htmlFor="address" error={errors.address?.message}>
            <Input
              id="address"
              autoComplete="street-address"
              aria-invalid={!!errors.address}
              {...register("address")}
            />
          </FormField>
          <FormField label="Zone" htmlFor="zoneId" error={errors.zoneId?.message}>
            <NativeSelect id="zoneId" aria-invalid={!!errors.zoneId} {...register("zoneId")}>
              <option value="">Choisir une zone</option>
              {zones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name}
                </option>
              ))}
            </NativeSelect>
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
              Annuler
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
