"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Check, ChevronDown, Loader2, Navigation, Package, Store } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { MissionActions } from "@/features/courier/components/mission-actions";
import { directionsUrl, formatPrice } from "@/features/courier/labels";
import type { Mission } from "@/features/courier/types";
import { formatDay } from "@/features/deliveries/labels";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { formatDistance, formatMinutes, SLOT_OPTIONS, TOUR_STATUS_LABELS } from "../labels";
import { usePickupTour } from "../queries";
import type { CourierTour, TourExecutionStop } from "../types";

const ACTIONABLE = ["ASSIGNED", "PICKED_UP", "IN_TRANSIT", "INCIDENT"];

const STOP_LABELS: Record<string, string> = {
  ASSIGNED: "À collecter",
  PICKED_UP: "Collecté",
  IN_TRANSIT: "En route",
  INCIDENT: "Incident",
  DELIVERED: "Livré",
  CANCELLED: "Annulé",
};

function DirectionsLink({
  latitude,
  longitude,
  address,
}: Parameters<typeof directionsUrl>[0] & { address: string }) {
  return (
    <a
      href={directionsUrl({ latitude, longitude, address })}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Itinéraire vers ${address}`}
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand/20 outline-none hover:bg-brand/40 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Navigation className="size-4" aria-hidden />
    </a>
  );
}

function TourStop({
  stop,
  open,
  onToggle,
}: {
  stop: TourExecutionStop;
  open: boolean;
  onToggle: () => void;
}) {
  const actionable = ACTIONABLE.includes(stop.status);
  const delivered = stop.status === "DELIVERED";
  const mission: Mission = { ...stop, status: stop.status as Mission["status"] };

  return (
    <div
      className={cn(
        "min-w-0 flex-1 rounded-2xl border bg-card p-4 transition-colors",
        open ? "border-brand" : "border-foreground/10",
      )}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={!actionable}
          aria-expanded={actionable ? open : undefined}
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{stop.recipientName}</span>
            <span className="block truncate text-sm text-muted-foreground">
              {stop.dropoffAddress}
            </span>
            <span
              className={cn(
                "mt-1 block text-xs",
                stop.status === "INCIDENT" ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {STOP_LABELS[stop.status] ?? stop.status}, {formatPrice(stop.price)}
            </span>
          </span>
          {actionable && (
            <ChevronDown
              aria-hidden
              className={cn("size-4 shrink-0 transition-transform", open && "rotate-180")}
            />
          )}
        </button>
        {!delivered && (
          <DirectionsLink
            latitude={stop.latitude}
            longitude={stop.longitude}
            address={stop.dropoffAddress}
          />
        )}
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <MissionActions mission={mission} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function CourierTourCard({ tour }: { tour: CourierTour }) {
  const pickup = usePickupTour();
  const [cash, setCash] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const slot = SLOT_OPTIONS.find((option) => option.value === tour.slot);
  const stops = tour.deliveries;
  const next = stops.find((stop) => ACTIONABLE.includes(stop.status));
  const stillOpen = stops.some((s) => s.id === openId && ACTIONABLE.includes(s.status));
  const currentId = openId === "" ? "" : stillOpen ? openId : next?.id;

  const toCollect = stops.filter((stop) => stop.status === "ASSIGNED");
  const delivered = stops.filter((stop) => stop.status === "DELIVERED").length;
  const shopStops = toCollect.filter((stop) => stop.cashPayer === "SHOP");
  const shopCash = shopStops.reduce((sum, stop) => sum + stop.price, 0);

  return (
    <MotionConfig reducedMotion="user">
      <article className="space-y-4">
        <header className="rounded-2xl bg-secondary/60 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-xl font-bold">{tour.reference}</h2>
              <p className="text-sm text-muted-foreground">
                {formatDay(tour.scheduledDate)}
                {slot ? `, ${slot.label.toLowerCase()} (${slot.hint})` : ""}
              </p>
            </div>
            <span className="rounded-full bg-card px-3 py-1 text-xs font-medium">
              {TOUR_STATUS_LABELS[tour.status]}
            </span>
          </div>

          <div aria-hidden className="mt-4 flex gap-1.5">
            {stops.map((stop) => (
              <span
                key={stop.id}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors",
                  stop.status === "DELIVERED" ? "bg-success" : "bg-card",
                )}
              />
            ))}
          </div>
          <p className="mt-2 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              {delivered} sur {stops.length} livré{delivered > 1 ? "s" : ""}
            </span>
            {tour.distanceMeters !== null && <span>{formatDistance(tour.distanceMeters)}</span>}
            {tour.durationMinutes !== null && <span>{formatMinutes(tour.durationMinutes)}</span>}
          </p>
        </header>

        <div className="rounded-2xl border border-foreground/10 bg-card p-4">
          <div className="flex items-center gap-3">
            <Store className="size-5 shrink-0" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">Collecte chez {tour.pickupPoint.shop.name}</p>
              <p className="truncate text-sm text-muted-foreground">{tour.pickupPoint.address}</p>
            </div>
            <DirectionsLink
              latitude={tour.pickupPoint.latitude}
              longitude={tour.pickupPoint.longitude}
              address={tour.pickupPoint.address}
            />
          </div>

          {toCollect.length > 0 && (
            <div className="mt-4 space-y-3 border-t pt-4">
              {shopCash > 0 && (
                <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                  <span>
                    <span className="block font-medium">J’ai encaissé {formatPrice(shopCash)}</span>
                    <span className="block text-xs text-muted-foreground">
                      auprès de la boutique, pour {shopStops.length} livraison
                      {shopStops.length > 1 ? "s" : ""}
                    </span>
                  </span>
                  <Switch checked={cash} onCheckedChange={setCash} />
                </label>
              )}
              {pickup.error && (
                <p role="alert" className="text-sm text-destructive">
                  {getErrorMessage(pickup.error)}
                </p>
              )}
              <Button
                variant="brand"
                size="xl"
                className="w-full rounded-xl"
                disabled={pickup.isPending || (shopCash > 0 && !cash)}
                onClick={() =>
                  pickup.mutate({
                    tourId: tour.id,
                    cashCollected: shopCash > 0 ? cash : undefined,
                  })
                }
              >
                {pickup.isPending ? (
                  <Loader2 className="animate-spin" aria-hidden />
                ) : (
                  <Package aria-hidden />
                )}
                {toCollect.length > 1
                  ? `J’ai récupéré les ${toCollect.length} colis`
                  : "J’ai récupéré le colis"}
              </Button>
              {shopCash > 0 && !cash && (
                <p className="text-center text-xs text-muted-foreground">
                  Confirmez l’encaissement pour continuer.
                </p>
              )}
            </div>
          )}
        </div>

        <ol>
          {stops.map((stop, index) => (
            <li key={stop.id} className="relative flex gap-3 pb-3 last:pb-0">
              {index < stops.length - 1 && (
                <span
                  aria-hidden
                  className="absolute top-12 bottom-0 left-4 border-l-2 border-dashed border-brand/50"
                />
              )}
              <span
                className={cn(
                  "mt-4 flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                  stop.status === "DELIVERED" ? "bg-success/15 text-success" : "bg-brand/20",
                )}
              >
                {stop.status === "DELIVERED" ? (
                  <Check className="size-4" aria-label="Livré" />
                ) : (
                  stop.tourStopOrder
                )}
              </span>
              <TourStop
                stop={stop}
                open={currentId === stop.id}
                onToggle={() => setOpenId(currentId === stop.id ? "" : stop.id)}
              />
            </li>
          ))}
        </ol>

        {stops.length > 0 && delivered === stops.length && (
          <p role="status" className="rounded-2xl bg-success/10 p-4 text-sm text-success">
            Tournée terminée : tous les arrêts sont livrés.
          </p>
        )}
      </article>
    </MotionConfig>
  );
}
