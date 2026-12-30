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
    <article className="rounded-3xl bg-card p-4 shadow-sm shadow-foreground/5 sm:p-5">
      <div className="flex items-start gap-4">
        <span
          aria-hidden
          className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand/15 font-heading text-2xl font-bold"
        >
          {company.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-lg font-bold">{company.name}</p>
          <a
            href={`tel:${company.phone}`}
            className="text-sm text-muted-foreground underline-offset-4 hover:underline"
          >
            {company.phone}
          </a>
        </div>
        <p className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
          {formatDay(invitation.createdAt)}
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">
          {getErrorMessage(error)}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-foreground/5 pt-4">
        {!canJoin && (
          <p className="mr-auto text-sm text-muted-foreground">
            Quittez votre société actuelle pour accepter.
          </p>
        )}
        <Button
          variant="ghost"
          size="lg"
          className="rounded-full"
          disabled={busy}
          onClick={() => decline.mutate(company.id)}
        >
          {decline.isPending ? "Refus…" : "Refuser"}
        </Button>
        <Button
          variant="brand"
          size="lg"
          className="rounded-full px-8"
          disabled={busy || !canJoin}
          onClick={() => accept.mutate(company.id)}
        >
          {accept.isPending ? "Acceptation…" : "Rejoindre"}
        </Button>
      </div>
    </article>
  );
}