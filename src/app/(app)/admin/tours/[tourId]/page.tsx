import { ArrowLeft, CalendarClock, MapPin, Route, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { formatDay } from "@/features/deliveries/labels";
import {
  formatDistance,
  formatMinutes,
  getTour,
  SLOT_OPTIONS,
  TOUR_STATUS_LABELS,
  TOUR_STATUS_TONES,
  TourStopsEditor,
} from "@/features/tours";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Tournée" };

const TOURS_PATH = "/admin/tours";

export default async function AdminTourPage({ params }: { params: Promise<{ tourId: string }> }) {
  const { tourId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(tourId)) notFound();
  const tour = await getTour(tourId);
  const slot = SLOT_OPTIONS.find((option) => option.value === tour.slot);

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <Link
        href={TOURS_PATH}
        className="inline-flex min-h-10 items-center gap-2 rounded-full bg-card px-4 text-sm font-medium shadow-sm shadow-foreground/5 hover:bg-muted"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Tournées
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <Badge
            variant="outline"
            className={cn("gap-1.5 border-transparent px-2.5 py-1", TOUR_STATUS_TONES[tour.status])}
          >
            <span aria-hidden className="size-1.5 rounded-full bg-current" />
            {TOUR_STATUS_LABELS[tour.status]}
          </Badge>
          <h1 className="mt-2 flex items-center gap-2 truncate font-heading text-3xl font-bold">
            <Route className="size-6 shrink-0 text-brand" aria-hidden />
            {tour.reference}
          </h1>
          <p className="text-sm text-muted-foreground">
            {tour.pickupPoint.shop.name} — {tour.pickupPoint.label}
          </p>
        </div>
        {tour.courier && (
          <p className="flex items-center gap-2 rounded-full bg-card px-4 py-2 text-sm shadow-sm shadow-foreground/5">
            <Truck className="size-4 text-brand" aria-hidden />
            {tour.courier.user.firstName} {tour.courier.user.lastName}
          </p>
        )}
      </header>

      <section className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarClock className="size-3.5" aria-hidden />
            Créneau
          </p>
          <p className="mt-1 text-sm font-medium">
            <span className="first-letter:uppercase">{formatDay(tour.scheduledDate)}</span>
            {slot ? `, ${slot.label.toLowerCase()} (${slot.hint})` : ""}
          </p>
        </div>
        <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5" aria-hidden />
            Distance estimée
          </p>
          <p className="mt-1 text-sm font-medium">
            {tour.distanceMeters !== null ? formatDistance(tour.distanceMeters) : "—"}
          </p>
        </div>
        <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
          <p className="text-xs text-muted-foreground">Durée estimée</p>
          <p className="mt-1 text-sm font-medium">
            {tour.durationMinutes !== null ? formatMinutes(tour.durationMinutes) : "—"}
          </p>
        </div>
      </section>

      <section className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5 sm:p-6">
        <h2 className="text-xs text-muted-foreground">Point de collecte</h2>
        <p className="mt-1 font-medium">{tour.pickupPoint.address}</p>
        <p className="text-sm text-muted-foreground">
          Tous les colis sont à récupérer ici avant de suivre le circuit.
        </p>
      </section>

      <TourStopsEditor tour={tour} />
    </div>
  );
}
