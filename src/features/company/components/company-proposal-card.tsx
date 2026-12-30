"use client";

import { Package, Timer } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Countdown } from "@/features/courier/components/countdown";
import { formatPrice, PARCEL_LABELS } from "@/features/courier/labels";
import type { Proposal } from "@/features/courier/types";
import { getErrorMessage } from "@/lib/api/errors";
import { useAcceptCompanyProposal, useRejectCompanyProposal } from "../queries";
import type { TeamCourier } from "../types";

const TTL_MS = 30 * 60 * 1000;
const PLACEHOLDER = "Choisir un livreur…";

const fullName = (courier: TeamCourier) => `${courier.user.firstName} ${courier.user.lastName}`;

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
  const selected = couriers.find((courier) => courier.id === courierId);

  return (
    <article className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5 sm:rounded-2xl sm:p-4">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="font-heading text-3xl font-bold tabular-nums sm:text-2xl">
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

      <p className="mt-5 font-semibold sm:mt-3">
        {delivery.fromZone.name} <span className="font-normal text-muted-foreground">vers</span>{" "}
        {delivery.toZone.name}
      </p>
      <p className="text-sm text-muted-foreground">{delivery.pickupAddress}</p>
      <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
        <Package className="size-4" aria-hidden />
        {PARCEL_LABELS[delivery.parcelSize]}
      </p>

      <div className="mt-5 rounded-2xl bg-muted/50 p-4 sm:mt-3 sm:rounded-xl sm:p-3">
        {couriers.length === 0 ? (
          <p className="text-sm">
            Aucun livreur validé dans votre équipe.{" "}
            <Link href={teamHref} className="font-medium underline underline-offset-4">
              Inviter un livreur
            </Link>
          </p>
        ) : (
          <>
            <label htmlFor={selectId} className="text-sm font-medium">
              Livreur affecté
            </label>
            <Select value={courierId} onValueChange={(value) => setCourierId(value ?? "")}>
              <SelectTrigger id={selectId} className="mt-2 w-full rounded-xl bg-card">
                <SelectValue placeholder={PLACEHOLDER}>
                  {selected ? fullName(selected) : PLACEHOLDER}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {couriers.map((courier) => (
                  <SelectItem key={courier.id} value={courier.id} className="py-2">
                    <Avatar className="size-7">
                      {courier.user.avatarUrl && (
                        <AvatarImage src={courier.user.avatarUrl} alt="" />
                      )}
                      <AvatarFallback className="text-xs">
                        {courier.user.firstName.charAt(0)}
                        {courier.user.lastName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    {fullName(courier)}
                    <span className="text-xs text-muted-foreground">
                      {courier.isAvailable ? "En ligne" : "Hors ligne"}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">
          {getErrorMessage(error)}
        </p>
      )}

      <div className="mt-5 flex gap-2 sm:mt-3">
        <Button
          variant="ghost"
          size="lg"
          className="rounded-full"
          disabled={busy}
          onClick={() => reject.mutate({ id: companyId, proposalId: proposal.id })}
        >
          {reject.isPending ? "Refus…" : "Refuser"}
        </Button>
        <Button
          variant="brand"
          size="lg"
          className="flex-1 rounded-full"
          disabled={busy || !courierId}
          onClick={() => accept.mutate({ id: companyId, proposalId: proposal.id, courierId })}
        >
          {accept.isPending ? "Affectation…" : "Accepter et affecter"}
        </Button>
      </div>
    </article>
  );
}