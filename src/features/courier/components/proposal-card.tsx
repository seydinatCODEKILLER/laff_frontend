"use client";

import { ArrowRight, Clock, MapPin, Package, Timer, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/errors";
import { formatDay } from "@/features/deliveries/labels";
import { formatPrice, PARCEL_LABELS, SLOT_LABELS } from "../labels";
import { useAcceptProposal, useRejectProposal } from "../queries";
import type { Proposal } from "../types";
import { Countdown } from "./countdown";

const TTL_MS = 30 * 60 * 1000;

export function ProposalCard({ proposal }: { proposal: Proposal }) {
  const accept = useAcceptProposal();
  const reject = useRejectProposal();
  const { delivery } = proposal;
  const busy = accept.isPending || reject.isPending;
  const economy = delivery.mode === "ECONOMY";
  const until =
    proposal.expiresAt ?? new Date(new Date(proposal.createdAt).getTime() + TTL_MS).toISOString();
  const error = accept.error ?? reject.error;

  return (
    <article className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
      <div className="flex items-center justify-between gap-3 bg-brand/20 px-5 py-2.5 text-sm font-medium">
        <span className="inline-flex items-center gap-1.5">
          <Timer className="size-4" aria-hidden />
          Répondez dans <Countdown until={until} />
        </span>
        <span className="font-mono text-xs">{delivery.reference}</span>
      </div>

      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-4">
          <p className="flex flex-wrap items-center gap-2 font-heading text-lg font-bold font-stretch-94%">
            {delivery.fromZone.name}
            <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
            {delivery.toZone.name}
          </p>
          <p className="font-heading text-xl font-bold whitespace-nowrap">
            {formatPrice(delivery.price)}
          </p>
        </div>

        <ul className="space-y-1.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              <span className="text-foreground">Collecte :</span> {delivery.pickupAddress}
            </span>
          </li>
          <li className="flex items-center gap-2">
            <Package className="size-4 shrink-0" aria-hidden />
            {PARCEL_LABELS[delivery.parcelSize]}
          </li>
          <li className="flex items-center gap-2">
            {economy ? (
              <Clock className="size-4 shrink-0" aria-hidden />
            ) : (
              <Zap className="size-4 shrink-0" aria-hidden />
            )}
            {economy && delivery.scheduledDate && delivery.slot
              ? `Économique, ${formatDay(delivery.scheduledDate)} ${SLOT_LABELS[delivery.slot]}`
              : "Rapide : à collecter dès maintenant"}
          </li>
        </ul>

        {error && (
          <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {getErrorMessage(error)}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            size="lg"
            disabled={busy}
            onClick={() => reject.mutate(proposal.id)}
          >
            {reject.isPending ? "Refus…" : "Refuser"}
          </Button>
          <Button
            variant="brand"
            size="lg"
            disabled={busy}
            onClick={() => accept.mutate(proposal.id)}
          >
            {accept.isPending ? "Acceptation…" : "Accepter"}
          </Button>
        </div>
      </div>
    </article>
  );
}
