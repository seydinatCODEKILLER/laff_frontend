"use client";

import { Clock, Package, Timer, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDay } from "@/features/deliveries/labels";
import { getErrorMessage } from "@/lib/api/errors";
import { formatPrice, PARCEL_LABELS, SLOT_LABELS } from "../labels";
import { useAcceptProposal, useRejectProposal } from "../queries";
import type { Proposal } from "../types";
import { Countdown } from "./countdown";

const TTL_MS = 30 * 60 * 1000;

export function ProposalCard({ proposal }: { proposal: Proposal }) {
  const accept = useAcceptProposal();
  const reject = useRejectProposal();
  const delivery = proposal.delivery!;
  const busy = accept.isPending || reject.isPending;
  const economy = delivery.mode === "ECONOMY";
  const until =
    proposal.expiresAt ?? new Date(new Date(proposal.createdAt).getTime() + TTL_MS).toISOString();
  const error = accept.error ?? reject.error;
  const ModeIcon = economy ? Clock : Zap;

  return (
    <article className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5 sm:p-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="font-heading text-3xl font-bold tabular-nums">
            {formatPrice(delivery.price)}
          </p>
          <p className="text-xs text-muted-foreground">{delivery.reference}</p>
        </div>
        <p className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand/15 px-3 py-1.5 text-sm font-semibold tabular-nums">
          <Timer className="size-4" aria-hidden />
          <span className="sr-only">Temps restant pour répondre :</span>
          <Countdown until={until} />
        </p>
      </header>

      <ol className="mt-5">
        <li className="flex gap-3">
          <div aria-hidden className="flex flex-col items-center pt-1.5">
            <span className="size-3 rounded-full bg-brand ring-4 ring-brand/20" />
            <span className="mt-2 w-0.5 flex-1 rounded-full bg-border" />
          </div>
          <div className="min-w-0 pb-4">
            <p className="font-semibold">{delivery.fromZone.name}</p>
            <p className="text-sm text-muted-foreground">
              <span className="sr-only">Collecte : </span>
              {delivery.pickupAddress}
            </p>
          </div>
        </li>
        <li className="flex gap-3">
          <span aria-hidden className="mt-1.5 size-3 shrink-0 rounded-full bg-foreground" />
          <p className="font-semibold">
            <span className="sr-only">Livraison : </span>
            {delivery.toZone.name}
          </p>
        </li>
      </ol>

      <div className="mt-5 space-y-2 rounded-2xl bg-muted/50 p-4 text-sm">
        <p className="flex items-center gap-2">
          <Package className="size-4 shrink-0" aria-hidden />
          {PARCEL_LABELS[delivery.parcelSize]}
        </p>
        <p className="flex items-center gap-2">
          <ModeIcon className="size-4 shrink-0" aria-hidden />
          {economy && delivery.scheduledDate && delivery.slot
            ? `Économique, ${formatDay(delivery.scheduledDate)} ${SLOT_LABELS[delivery.slot]}`
            : "Rapide : à collecter dès maintenant"}
        </p>
      </div>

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
          {accept.isPending ? "Acceptation…" : "Accepter"}
        </Button>
      </div>
    </article>
  );
}