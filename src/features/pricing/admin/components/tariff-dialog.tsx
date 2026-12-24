"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftRight } from "lucide-react";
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
import { useSaveTariff } from "../queries";
import { tariffSchema, type TariffValues } from "../schemas";
import type { AdminZone, Tariff } from "../types";

interface TariffDialogProps {
  from: AdminZone;
  to: AdminZone;
  tariff?: Tariff;
  onClose: () => void;
}

export function TariffDialog({ from, to, tariff, onClose }: TariffDialogProps) {
  const router = useRouter();
  const save = useSaveTariff();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(tariffSchema),
    defaultValues: {
      standardPrice: tariff ? String(tariff.standardPrice) : "",
      economyPrice: tariff ? String(tariff.economyPrice) : "",
    },
  });
  const sameZone = from.id === to.id;

  function onSubmit(values: TariffValues) {
    save.mutate(
      { fromZoneId: from.id, toZoneId: to.id, ...values },
      {
        onSuccess: () => {
          toast.success("Tarif enregistré");
          onClose();
          router.refresh();
        },
      },
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !save.isPending && onClose()}>
      <DialogContent className="gap-5 p-6 sm:max-w-md">
        <DialogHeader className="gap-1">
          <DialogTitle className="flex flex-wrap items-center gap-x-2 text-lg font-semibold">
            {sameZone ? (
              `Dans ${from.name}`
            ) : (
              <>
                {from.name}
                <ArrowLeftRight
                  className="size-4 text-muted-foreground"
                  aria-label="vers et depuis"
                />
                {to.name}
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {sameZone
              ? "Prix d'une livraison dont le départ et l'arrivée sont dans cette zone."
              : "Ce prix vaut dans les deux sens."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <FormError error={asApiError(save.error)} />
          <FormField
            label="Tarif rapide (FCFA)"
            htmlFor="standardPrice"
            error={errors.standardPrice?.message}
            hint="Exemple : 1500"
          >
            <Input
              id="standardPrice"
              inputMode="numeric"
              autoComplete="off"
              className="h-10 px-3"
              aria-invalid={!!errors.standardPrice}
              {...register("standardPrice")}
            />
          </FormField>
          <FormField
            label="Tarif économique (FCFA)"
            htmlFor="economyPrice"
            error={errors.economyPrice?.message}
            hint="Au plus égal au tarif rapide."
          >
            <Input
              id="economyPrice"
              inputMode="numeric"
              autoComplete="off"
              className="h-10 px-3"
              aria-invalid={!!errors.economyPrice}
              {...register("economyPrice")}
            />
          </FormField>
          <DialogFooter className="-mx-6 mt-2 -mb-6 px-6 py-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={save.isPending}>
              Annuler
            </Button>
            <Button type="submit" variant="brand" disabled={save.isPending}>
              {save.isPending ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}