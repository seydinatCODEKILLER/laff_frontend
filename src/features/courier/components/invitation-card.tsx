"use client";

import { Building2 } from "lucide-react";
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
    <article className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand/20"
        >
          <Building2 className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-lg font-bold font-stretch-94%">
            {company.name}
          </p>
          <p className="text-sm text-muted-foreground">
            {company.phone} · invitation du {formatDay(invitation.createdAt)}
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {getErrorMessage(error)}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
        {!canJoin && (
          <p className="mr-auto text-sm text-muted-foreground">
            Quittez votre société actuelle pour accepter.
          </p>
        )}
        <Button variant="outline" disabled={busy} onClick={() => decline.mutate(company.id)}>
          {decline.isPending ? "Refus…" : "Refuser"}
        </Button>
        <Button
          variant="brand"
          disabled={busy || !canJoin}
          onClick={() => accept.mutate(company.id)}
        >
          {accept.isPending ? "Acceptation…" : "Rejoindre"}
        </Button>
      </div>
    </article>
  );
}