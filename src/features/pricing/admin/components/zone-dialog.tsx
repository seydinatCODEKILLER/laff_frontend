"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormError } from "@/components/shared/form-error";
import { FormField } from "@/components/shared/form-field";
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
import { asApiError } from "@/lib/api/errors";
import { useCreateZone, useUpdateZone } from "../queries";
import { zoneSchema, type ZoneValues } from "../schemas";
import type { AdminZone } from "../types";
import { MapPin } from "lucide-react";

interface ZoneDialogProps {
  /** null pour créer une zone */
  zone: AdminZone | null;
  onClose: () => void;
}

export function ZoneDialog({ zone, onClose }: ZoneDialogProps) {
  const router = useRouter();
  const create = useCreateZone();
  const update = useUpdateZone();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(zoneSchema),
    defaultValues: { name: zone?.name ?? "" },
  });
  const pending = create.isPending || update.isPending;

  function done(message: string) {
    toast.success(message);
    onClose();
    router.refresh();
  }

  function onSubmit({ name }: ZoneValues) {
    if (!zone) {
      create.mutate(name, { onSuccess: () => done("Zone ajoutée") });
      return;
    }
    if (name === zone.name) return onClose();
    update.mutate(
      { zoneId: zone.id, changes: { name } },
      { onSuccess: () => done("Zone renommée") },
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent className="gap-5 p-6 sm:max-w-md">
        <DialogHeader className="gap-1">
          <span className="mb-2 flex size-11 items-center justify-center rounded-xl bg-brand/15">
            <MapPin className="size-5" aria-hidden />
          </span>
          <DialogTitle className="text-lg font-semibold">
            {zone ? "Renommer la zone" : "Nouvelle zone"}
          </DialogTitle>
          <DialogDescription>
            Les commerçants et les livreurs choisissent leur zone dans cette liste.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <FormError error={asApiError(create.error ?? update.error)} />
          <FormField
            label="Nom de la zone"
            htmlFor="zone-name"
            error={errors.name?.message}
            hint="Exemple : Keur Massar"
          >
            <Input
              id="zone-name"
              className="h-10 px-3"
              autoComplete="off"
              aria-invalid={!!errors.name}
              {...register("name")}
            />
          </FormField>
          <DialogFooter className="-mx-6 mt-2 -mb-6 px-6 py-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
              Annuler
            </Button>
            <Button type="submit" variant="brand" disabled={pending}>
              {pending ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
