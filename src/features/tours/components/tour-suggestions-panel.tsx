"use client";

import { motion, MotionConfig } from "framer-motion";
import { Loader2, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PARCEL_LABELS } from "@/features/courier/labels";
import { VEHICLE_LABELS } from "@/features/verification/labels";
import { getErrorMessage } from "@/lib/api/errors";
import { formatDistance, formatMinutes, SLOT_OPTIONS, VEHICLE_OPTIONS } from "../labels";
import { useCreateTour, useSuggestions } from "../queries";
import type { PickupPointOption, Slot } from "../types";
import { DateField, SelectField } from "./tour-fields";

const tomorrowIso = () => new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);

const LEFTOVER_LABELS: Record<string, string> = {
  NO_GROUP: "Isolée",
  CAPACITY: "Capacité dépassée",
  DURATION: "Trop éloignée",
};

export function TourSuggestionsPanel({ pickupPoints }: { pickupPoints: PickupPointOption[] }) {
  const [pickupPointId, setPickupPointId] = useState(pickupPoints[0]?.id ?? "");
  const [date, setDate] = useState(tomorrowIso());
  const [slot, setSlot] = useState<Slot>("MORNING");
  const [vehicle, setVehicle] = useState(VEHICLE_OPTIONS[1]!.value);
  const [created, setCreated] = useState<string | null>(null);

  const input = useMemo(
    () => ({ pickupPointId, date, slot, vehicle }),
    [pickupPointId, date, slot, vehicle],
  );
  const suggestions = useSuggestions(input, pickupPointId !== "" && date !== "");
  const create = useCreateTour();
  const data = suggestions.data;

  function createTour(deliveryIds: string[]) {
    create.mutate(
      { pickupPointId, date, slot, deliveryIds },
      {
        onSuccess: (tour) => {
          setCreated(tour.reference);
          toast.success(`Tournée ${tour.reference} créée en brouillon.`);
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  }

  if (pickupPoints.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed p-6 text-sm text-muted-foreground">
        Aucun point de collecte géolocalisé : les boutiques doivent d&apos;abord renseigner leurs
        coordonnées GPS.
      </p>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <section className="space-y-4">
        <div className="rounded-2xl bg-secondary/60 p-5">
          <h2 className="font-heading text-lg font-bold">Regrouper des livraisons</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Choisissez un point, un jour et un créneau pour voir les tournées réalisables.
          </p>

          <div
            className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
            onChange={() => setCreated(null)}
          >
            <SelectField
              id="tour-pickup"
              label="Point de collecte"
              value={pickupPointId}
              items={pickupPoints.map((point) => ({
                value: point.id,
                label: `${point.shop.name}, ${point.label}`,
              }))}
              onChange={(value) => {
                setPickupPointId(value);
                setCreated(null);
              }}
            />

            <DateField
              value={date}
              onChange={(value) => {
                setDate(value);
                setCreated(null);
              }}
            />

            <div className="space-y-1.5">
              <span className="text-sm font-medium">Créneau</span>
              <div
                role="radiogroup"
                aria-label="Créneau"
                className="grid h-10 grid-cols-3 rounded-xl bg-card p-1"
              >
                {SLOT_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={slot === option.value}
                    onClick={() => {
                      setSlot(option.value);
                      setCreated(null);
                    }}
                    className="relative rounded-lg text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {slot === option.value && (
                      <motion.span
                        layoutId="tour-slot"
                        className="absolute inset-0 rounded-lg bg-brand/25"
                      />
                    )}
                    <span className="relative">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <SelectField
              id="tour-vehicle"
              label="Véhicule cible"
              value={vehicle}
              items={VEHICLE_OPTIONS}
              onChange={(value) => {
                setVehicle(value as typeof vehicle);
                setCreated(null);
              }}
            />
          </div>
        </div>

        {/* Hors de la liste : le message reste visible même si le bassin se vide */}
        {created && (
          <p role="status" className="rounded-xl bg-success/10 p-3 text-sm text-success">
            Tournée <span className="font-mono font-medium">{created}</span> créée en brouillon.
          </p>
        )}

        {suggestions.isPending ? (
          <p role="status" className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Recherche des regroupements…
          </p>
        ) : suggestions.error ? (
          <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            {getErrorMessage(suggestions.error)}
          </p>
        ) : data && data.poolSize === 0 ? (
          <p className="rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">
            Aucune livraison économique confirmée pour ces critères.
          </p>
        ) : data ? (
          <>
            <p className="text-sm text-muted-foreground">
              {data.poolSize} livraison{data.poolSize > 1 ? "s" : ""} à regrouper,{" "}
              {data.tours.length} tournée{data.tours.length > 1 ? "s" : ""} possible
              {data.tours.length > 1 ? "s" : ""}.
            </p>

            <div className="grid items-start gap-4 lg:grid-cols-2">
              {data.tours.map((suggestion, index) => (
                <motion.article
                  key={suggestion.stops.map((stop) => stop.id).join("-")}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.06 }}
                  className="rounded-2xl border border-foreground/10 bg-card p-5"
                >
                  <p className="font-heading font-bold">Tournée possible {index + 1}</p>
                  <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                    <span>{formatDistance(suggestion.distanceMeters)}</span>
                    <span>{formatMinutes(suggestion.durationMinutes)}</span>
                    <span title="Intersection des fenêtres de créneau des zones desservies">
                      sur {formatMinutes(suggestion.windowMinutes)} disponibles
                    </span>
                    <span>Volume {suggestion.volumeUnits}</span>
                    {suggestion.minVehicle && (
                      <span>{VEHICLE_LABELS[suggestion.minVehicle]} suffit</span>
                    )}
                  </p>

                  <ol className="mt-4">
                    {suggestion.stops.map((stop, i) => (
                      <li key={stop.id} className="relative flex gap-3 pb-4 text-sm last:pb-0">
                        {i < suggestion.stops.length - 1 && (
                          <span
                            aria-hidden
                            className="absolute top-6 bottom-0 left-3 border-l-2 border-dashed border-brand/50"
                          />
                        )}
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand/20 text-xs font-bold">
                          {stop.position}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium">{stop.recipientName}</span>
                          <span className="block truncate text-muted-foreground">
                            {stop.dropoffAddress}
                          </span>
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {PARCEL_LABELS[stop.parcelSize]}
                        </span>
                      </li>
                    ))}
                  </ol>

                  <Button
                    variant="brand"
                    className="mt-5 w-full rounded-xl"
                    disabled={create.isPending}
                    onClick={() => createTour(suggestion.stops.map((stop) => stop.id))}
                  >
                    {create.isPending &&
                    create.variables?.deliveryIds[0] === suggestion.stops[0]?.id ? (
                      <Loader2 className="animate-spin" aria-hidden />
                    ) : (
                      <Plus aria-hidden />
                    )}
                    Créer la tournée
                  </Button>
                </motion.article>
              ))}
            </div>

            {data.leftovers.length > 0 && (
              <div className="rounded-2xl bg-secondary/60 p-4">
                <p className="text-sm font-medium">
                  Hors tournées : {data.leftovers.length}, à attribuer individuellement
                </p>
                <ul className="mt-2 space-y-1.5">
                  {data.leftovers.map(({ delivery, reason }) => (
                    <li
                      key={delivery.id}
                      className="flex flex-wrap justify-between gap-2 text-sm text-muted-foreground"
                    >
                      <span className="font-mono text-xs">{delivery.reference}</span>
                      <span>{delivery.dropoffAddress}</span>
                      <span className="text-xs font-medium">
                        {LEFTOVER_LABELS[reason] ?? reason}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : null}
      </section>
    </MotionConfig>
  );
}
