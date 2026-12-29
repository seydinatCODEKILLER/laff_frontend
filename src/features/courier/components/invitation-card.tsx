"use client";

import { Button } from "@/components/ui/button";
import { formatDay } from "@/features/deliveries/labels";
import { getErrorMessage } from "@/lib/api/errors";
import { useAcceptInvitation, useDeclineInvitation } from "../queries";
import type { Invitation } from "../types";

export function InvitationCard({
  invitation,
  canJoin,
}: {
  invitation: Invitation;
  /** Un livreur ne peut appartenir qu'à une société à la fois */
  canJoin: boolean;
}) {
  const accept = useAcceptInvitation();
  const decline = useDeclineInvitation();
  const { company } = invitation;
  const busy = accept.isPending || decline.isPending;
  const error = accept.error ?? decline.error;

  return (
    <article className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5 sm:p-6">
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand/15 font-heading text-lg font-bold"
        >
          {company.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-lg font-bold">{company.name}</p>
          <p className="text-sm text-muted-foreground">{company.phone}</p>
          <p className="text-xs text-muted-foreground">
            Invitation du {formatDay(invitation.createdAt)}
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">
          {getErrorMessage(error)}
        </p>
      )}

      {!canJoin && (
        <p className="mt-4 rounded-2xl bg-muted/50 p-3 text-sm text-muted-foreground">
          Quittez votre société actuelle pour accepter.
        </p>
      )}

      <div className="mt-5 flex gap-2">
        <Button
          variant="ghost"
          size="xl"
          className="rounded-full"
          disabled={busy}
          onClick={() => decline.mutate(company.id)}
        >
          {decline.isPending ? "Refus…" : "Refuser"}
        </Button>
        <Button
          variant="brand"
          size="xl"
          className="flex-1 rounded-full"
          disabled={busy || !canJoin}
          onClick={() => accept.mutate(company.id)}
        >
          {accept.isPending ? "Acceptation…" : "Rejoindre"}
        </Button>
      </div>
    </article>
  );
}