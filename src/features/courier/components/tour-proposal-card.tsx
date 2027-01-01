"use client";

import { CalendarClock, MapPin, Package, Route, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDay } from "@/features/deliveries/labels";
import { getErrorMessage } from "@/lib/api/errors";
import { PARCEL_LABELS, SLOT_LABELS } from "../labels";
import { useAcceptProposal, useRejectProposal } from "../queries";
import type { Proposal } from "../types";
import { Countdown } from "./countdown";

const TTL_MS = 30 * 60 * 1000;

/** Variante « tournée » de la carte de proposition : circuit complet, gain total. */
export function TourProposalCard({ proposal }: { proposal: Proposal }) {
  const accept = useAcceptProposal();
  const reject = useRejectProposal();
  const tour = proposal.tour!;
  const busy = accept.isPending || reject.isPending;
  const until =
    proposal.expiresAt ?? new Date(new Date(proposal.createdAt).getTime() + TTL_MS).toISOString();
  const error = accept.error ?? reject.error;
  const total = tour.deliveries.reduce((sum, stop) => sum + stop.price, 0);

  return (
    <article className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5 sm:p-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-heading text-2xl font-bold tabular-nums">
            <Route className="size-5 text-brand" aria-hidden />
            Tournée · {tour.deliveries.length} arrêts
          </p>
          <p className="text-xs text-muted-foreground">
            {tour.reference} · {SLOT_LABELS[tour.slot]}
          </p>
        </div>
        <p className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand/15 px-3 py-1.5 text-sm font-semibold tabular-nums">
          <Timer className="size-4" aria-hidden />
          <span className="sr-only">Temps restant pour répondre :</span>
          <Countdown until={until} />
        </p>
      </header>

      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <CalendarClock className="size-4" aria-hidden />
          <span className="first-letter:uppercase">{formatDay(tour.scheduledDate)}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="size-4" aria-hidden />
          Collecte : {tour.pickupPoint.address}
        </span>
        {tour.distanceMeters !== null && tour.durationMinutes !== null && (
          <span>
            ≈ {(tour.distanceMeters / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} km
            · {tour.durationMinutes} min
          </span>
        )}
      </p>

      <ol className="mt-5 space-y-2">
        {tour.deliveries.map((stop, index) => (
          <li key={stop.reference} className="flex items-center gap-3 text-sm">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand/15 text-xs font-bold text-brand">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-medium">{stop.recipientName}</span>
              <span className="text-muted-foreground"> · {stop.dropoffAddress}</span>
            </span>
            <span className="hidden shrink-0 items-center gap-1 text-xs text-muted-foreground sm:flex">
              <Package className="size-3" aria-hidden />
              {PARCEL_LABELS[stop.parcelSize]}
            </span>
          </li>
        ))}
      </ol>

      <p className="mt-4 rounded-2xl bg-muted/50 p-4 text-sm">
        Encaissements en espèces à prévoir sur la tournée :{" "}
        <span className="font-semibold tabular-nums">
          {total.toLocaleString("fr-FR")} FCFA
        </span>{" "}
        (selon le règlement de chaque livraison).
      </p>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">
          {getErrorMessage(error)}
        </p>
      )}

      <div className="mt-5 flex gap-2">
        <Button
          variant="ghost"
          size="xl"
          className="rounded-full"
          disabled={busy}
          onClick={() => reject.mutate(proposal.id)}
        >
          {reject.isPending ? "Refus…" : "Refuser"}
        </Button>
        <Button
          variant="brand"
          size="xl"
          className="flex-1 rounded-full"
          disabled={busy}
          onClick={() => accept.mutate(proposal.id)}
        >
          {accept.isPending ? "Acceptation…" : "Accepter la tournée"}
        </Button>
      </div>
    </article>
  );
}