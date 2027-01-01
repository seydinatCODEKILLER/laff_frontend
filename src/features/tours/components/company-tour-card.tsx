import { Check, MapPin, Phone, Route, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDay } from "@/features/deliveries/labels";
import { cn } from "@/lib/utils";
import {
  formatDistance,
  formatMinutes,
  SLOT_OPTIONS,
  TOUR_STATUS_LABELS,
  TOUR_STATUS_TONES,
} from "../labels";
import type { CompanyTour } from "../types";

const STOP_TONES: Record<string, string> = {
  ASSIGNED: "bg-muted text-muted-foreground",
  PICKED_UP: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
  IN_TRANSIT: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
  INCIDENT: "bg-destructive/10 text-destructive",
  DELIVERED: "bg-success/10 text-success",
};

const STOP_LABELS: Record<string, string> = {
  ASSIGNED: "À collecter",
  PICKED_UP: "Collecté",
  IN_TRANSIT: "En route",
  INCIDENT: "Incident",
  DELIVERED: "Livré",
};

/** Suivi d'une tournée exécutée par un livreur de l'équipe (lecture). */
export function CompanyTourCard({ tour }: { tour: CompanyTour }) {
  const slot = SLOT_OPTIONS.find((option) => option.value === tour.slot);
  const delivered = tour.deliveries.filter((stop) => stop.status === "DELIVERED").length;
  const total = tour.deliveries.length;

  return (
    <article className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-heading text-xl font-bold">
            <Route className="size-5 text-brand" aria-hidden />
            {tour.reference}
          </p>
          <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Store className="size-3.5" aria-hidden />
              {tour.pickupPoint.shop.name}
            </span>
            <span>
              <span className="first-letter:uppercase">{formatDay(tour.scheduledDate)}</span>
              {slot ? `, ${slot.label.toLowerCase()}` : ""}
            </span>
            {tour.distanceMeters !== null && tour.durationMinutes !== null && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden />
                {formatDistance(tour.distanceMeters)} · {formatMinutes(tour.durationMinutes)}
              </span>
            )}
          </p>
        </div>
        <Badge
          variant="outline"
          className={cn("gap-1.5 border-transparent px-2.5 py-1", TOUR_STATUS_TONES[tour.status])}
        >
          <span aria-hidden className="size-1.5 rounded-full bg-current" />
          {TOUR_STATUS_LABELS[tour.status]}
        </Badge>
      </header>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-muted/50 p-4">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Exécutée par</p>
          <p className="truncate font-medium">
            {tour.courier.user.firstName} {tour.courier.user.lastName}
          </p>
        </div>
        <a
          href={`tel:${tour.courier.user.phone}`}
          aria-label={`Appeler ${tour.courier.user.firstName} ${tour.courier.user.lastName}`}
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success/10 text-success hover:bg-success/20"
        >
          <Phone className="size-4" aria-hidden />
        </a>
      </div>

      <p className="mt-4 text-sm font-medium">
        {delivered} / {total} arrêt{total > 1 ? "s" : ""} livré{delivered > 1 ? "s" : ""}
      </p>
      <ol className="mt-3 space-y-2">
        {tour.deliveries.map((stop) => (
          <li key={stop.id} className="flex items-center gap-3 text-sm">
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                STOP_TONES[stop.status] ?? STOP_TONES.ASSIGNED,
              )}
            >
              {stop.status === "DELIVERED" ? (
                <Check className="size-3.5" aria-hidden />
              ) : (
                stop.tourStopOrder
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-medium">{stop.recipientName}</span>
              <span className="text-muted-foreground"> · {stop.dropoffAddress}</span>
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {STOP_LABELS[stop.status] ?? stop.status}
            </span>
          </li>
        ))}
      </ol>
    </article>
  );
}
