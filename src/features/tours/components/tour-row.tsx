import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  formatDistance,
  formatMinutes,
  SLOT_OPTIONS,
  TOUR_STATUS_LABELS,
  TOUR_STATUS_TONES,
} from "../labels";
import type { TourSummary } from "../types";

const dayNumber = new Intl.DateTimeFormat("fr-FR", { day: "numeric", timeZone: "UTC" });
const month = new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" });

export function TourRow({ tour }: { tour: TourSummary }) {
  const slot = SLOT_OPTIONS.find((option) => option.value === tour.slot);
  const date = new Date(tour.scheduledDate);
  const stops = tour._count.deliveries;
  const courier = tour.courier
    ? `${tour.courier.user.firstName} ${tour.courier.user.lastName}`
    : "Pas de livreur";

  return (
    <Link
      href={`/admin/tours/${tour.id}`}
      className="group flex items-center gap-4 rounded-2xl border border-foreground/10 bg-card p-4 transition-colors outline-none hover:border-brand hover:bg-brand/5 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-brand/15">
        <span className="font-heading text-xl leading-none font-bold">
          {dayNumber.format(date)}
        </span>
        <span className="mt-1 text-xs text-muted-foreground">{month.format(date)}</span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{tour.pickupPoint.shop.name}</p>
        <p className="truncate text-sm text-muted-foreground">
          {tour.pickupPoint.label}, {slot?.label.toLowerCase()}
        </p>
        <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
          <span>
            {stops} arrêt{stops > 1 ? "s" : ""}
          </span>
          {tour.distanceMeters !== null && <span>{formatDistance(tour.distanceMeters)}</span>}
          {tour.durationMinutes !== null && <span>{formatMinutes(tour.durationMinutes)}</span>}
          <span className="font-mono">{tour.reference}</span>
        </p>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1">
        <Badge
          variant="outline"
          className={cn("gap-1.5 border-transparent px-2.5 py-1", TOUR_STATUS_TONES[tour.status])}
        >
          <span aria-hidden className="size-1.5 rounded-full bg-current" />
          {TOUR_STATUS_LABELS[tour.status]}
        </Badge>
        <span className="hidden text-xs text-muted-foreground sm:block">{courier}</span>
      </div>
      <ChevronRight
        aria-hidden
        className="hidden size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 md:block"
      />
    </Link>
  );
}
