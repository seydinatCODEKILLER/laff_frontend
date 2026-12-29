"use client";

import { ArrowRight, MapPin, Timer } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Countdown } from "@/features/courier/components/countdown";
import { formatPrice, PARCEL_LABELS } from "@/features/courier/labels";
import type { Proposal } from "@/features/courier/types";
import { getErrorMessage } from "@/lib/api/errors";
import { useAcceptCompanyProposal, useRejectCompanyProposal } from "../queries";
import type { TeamCourier } from "../types";

const TTL_MS = 30 * 60 * 1000;

interface Props {
  companyId: string;
  proposal: Proposal;
  /** Livreurs validés de l'équipe : seuls ceux-là peuvent être affectés */
  couriers: TeamCourier[];
  teamHref: string;
}

export function CompanyProposalCard({ companyId, proposal, couriers, teamHref }: Props) {
  const [courierId, setCourierId] = useState("");
  const accept = useAcceptCompanyProposal();
  const reject = useRejectCompanyProposal();
  const selectId = useId();
  const { delivery } = proposal;
  const busy = accept.isPending || reject.isPending;
  const error = accept.error ?? reject.error;
  const until =
    proposal.expiresAt ?? new Date(new Date(proposal.createdAt).getTime() + TTL_MS).toISOString();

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
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            {delivery.pickupAddress} · {PARCEL_LABELS[delivery.parcelSize]}
          </span>
        </p>

        {couriers.length === 0 ? (
          <p className="rounded-xl bg-muted/60 p-3.5 text-sm">
            Aucun livreur validé dans votre équipe.{" "}
            <Link href={teamHref} className="font-medium underline underline-offset-4">
              Inviter un livreur
            </Link>
          </p>
        ) : (
          <div className="space-y-1.5">
            <label htmlFor={selectId} className="text-sm font-medium">
              Livreur affecté
            </label>
            <select
              id={selectId}
              value={courierId}
              onChange={(event) => setCourierId(event.target.value)}
              className="h-10 w-full rounded-lg border bg-transparent px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm"
            >
              <option value="">Choisir un livreur…</option>
              {couriers.map((courier) => (
                <option key={courier.id} value={courier.id}>
                  {courier.user.firstName} {courier.user.lastName}
                  {courier.isAvailable ? "" : " (hors ligne)"}
                </option>
              ))}
            </select>
          </div>
        )}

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
            onClick={() => reject.mutate({ id: companyId, proposalId: proposal.id })}
          >
            {reject.isPending ? "Refus…" : "Refuser"}
          </Button>
          <Button
            variant="brand"
            size="lg"
            disabled={busy || !courierId}
            onClick={() => accept.mutate({ id: companyId, proposalId: proposal.id, courierId })}
          >
            {accept.isPending ? "Affectation…" : "Accepter et affecter"}
          </Button>
        </div>
      </div>
    </article>
  );
}
