"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LocateFixed } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

/** Leaflet n'existe que dans le navigateur : la carte est chargée à la demande */
const MapPicker = dynamic(() => import("@/components/shared/map-picker").then((m) => m.MapPicker), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-xl bg-muted/60" aria-hidden />,
});

const GEOLOCATION_ERRORS: Record<number, string> = {
  1: "Position refusée. Autorisez la localisation dans votre navigateur ou saisissez les coordonnées.",
  2: "Position introuvable. Réessayez ou saisissez les coordonnées.",
  3: "La localisation a pris trop de temps. Réessayez.",
};

export function PickupPointDialog({ shopId, point, zones, onClose }: PickupPointDialogProps) {
  const router = useRouter();
  const create = useCreatePickupPoint();
  const update = useUpdatePickupPoint();
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(pickupPointSchema),
    defaultValues: {
      label: point?.label ?? "",
      address: point?.address ?? "",
      zoneId: point?.zoneId ?? "",
      latitude: point?.latitude != null ? String(point.latitude) : "",
      longitude: point?.longitude != null ? String(point.longitude) : "",
    },
  });
  const pending = create.isPending || update.isPending;
  const zoneItems = zones.map((zone) => ({ value: zone.id, label: zone.name }));

  // Position en cours : alimente la mini-carte, et le viseur part de là.
  const latWatch = useWatch({ control, name: "latitude" });
  const lngWatch = useWatch({ control, name: "longitude" });
  const position =
    latWatch && lngWatch
      ? {
          latitude: Number(latWatch.replace(",", ".")),
          longitude: Number(lngWatch.replace(/[−–—]/g, "-").replace(",", ".")),
        }
      : null;

  function done(message: string) {
    toast.success(message);
    onClose();
    router.refresh();
  }

  function locate() {
    if (!navigator.geolocation) {
      setLocationError("La localisation n'est pas disponible sur cet appareil.");
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const options = { shouldValidate: true, shouldDirty: true } as const;
        setValue("latitude", coords.latitude.toFixed(6), options);
        setValue("longitude", coords.longitude.toFixed(6), options);
        setLocating(false);
      },
      (error) => {
        setLocationError(GEOLOCATION_ERRORS[error.code] ?? "Localisation impossible.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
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
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto p-6 sm:max-w-md">
        <DialogHeader className="gap-1">
          <DialogTitle className="text-lg font-semibold">
            {point ? "Modifier le point de collecte" : "Nouveau point de collecte"}
          </DialogTitle>
          <DialogDescription>
            C&apos;est l&apos;endroit où le livreur récupère les colis. Sa zone détermine le prix de
            la livraison.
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
            <Input
              id="label"
              className="h-10 px-3"
              aria-invalid={!!errors.label}
              {...register("label")}
            />
          </FormField>
          <FormField label="Adresse" htmlFor="address" error={errors.address?.message}>
            <Input
              id="address"
              autoComplete="street-address"
              className="h-10 px-3"
              aria-invalid={!!errors.address}
              {...register("address")}
            />
          </FormField>
          <FormField label="Zone" htmlFor="zoneId" error={errors.zoneId?.message}>
            <Controller
              control={control}
              name="zoneId"
              render={({ field }) => (
                <Select
                  items={zoneItems}
                  value={field.value || null}
                  onValueChange={(value) => field.onChange(value ?? "")}
                  name={field.name}
                >
                  <SelectTrigger id="zoneId" aria-invalid={!!errors.zoneId} onBlur={field.onBlur}>
                    <SelectValue placeholder="Choisir une zone" />
                  </SelectTrigger>
                  <SelectContent>
                    {zoneItems.map((zone) => (
                      <SelectItem key={zone.value} value={zone.value}>
                        {zone.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>

          <fieldset className="space-y-3 rounded-xl border bg-muted/30 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <legend className="sr-only">Position GPS</legend>
              <div>
                <p className="text-sm font-medium">Position GPS</p>
                <p className="text-xs text-muted-foreground">
                  Le livreur s&apos;en sert pour naviguer jusqu&apos;au point.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={locate}
                disabled={locating}
              >
                <LocateFixed aria-hidden />
                {locating ? "Localisation…" : "Utiliser ma position"}
              </Button>
            </div>
            {locationError && (
              <p role="alert" className="text-xs text-destructive">
                {locationError}
              </p>
            )}
            {errors.latitude || errors.longitude ? (
              <p role="alert" className="text-xs text-destructive">
                {errors.latitude?.message ?? errors.longitude?.message}
              </p>
            ) : null}

            {/* Mini-carte + viseur plein écran (recherche de lieu incluse) :
                la position se pose visuellement, plus de coordonnées à taper. */}
            <MapPicker
              value={position}
              onChange={(next) => {
                const options = { shouldValidate: true, shouldDirty: true } as const;
                if (!next) {
                  setValue("latitude", "", options);
                  setValue("longitude", "", options);
                  return;
                }
                setValue("latitude", next.latitude.toFixed(6), options);
                setValue("longitude", next.longitude.toFixed(6), options);
              }}
            />
            <p className="text-xs text-muted-foreground">
              {position
                ? "Cliquez la carte pour déplacer, ou « Positionner précisément » pour chercher le lieu."
                : "Cliquez la carte, « Positionner précisément » (recherche de lieu) ou « Utiliser ma position »."}
            </p>
          </fieldset>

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
