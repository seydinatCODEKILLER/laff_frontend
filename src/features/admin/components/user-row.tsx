"use client";

import { MailCheck } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS } from "@/config/roles";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { formatJoined } from "../format";
import { useSetUserActive } from "../queries";
import type { AdminUser } from "../types";

export function UserRow({ user, isSelf }: { user: AdminUser; isSelf: boolean }) {
  const [confirming, setConfirming] = useState(false);
  const setActive = useSetUserActive();
  const name = `${user.firstName} ${user.lastName}`;

  return (
    <article
      className={cn(
        "flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10",
        !user.isActive && "opacity-70",
      )}
    >
      <Avatar className="size-11">
        {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
        <AvatarFallback>{user.firstName.charAt(0)}</AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 font-medium">
          <span className="truncate">{name}</span>
          {isSelf && <span className="text-xs font-normal text-muted-foreground">(vous)</span>}
          {user.emailVerifiedAt && (
            <MailCheck className="size-3.5 text-success" aria-label="Adresse e-mail vérifiée" />
          )}
        </p>
        <p className="truncate text-sm text-muted-foreground">
          {user.phone}
          {user.email && <> · {user.email}</>}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Inscrit le {formatJoined(user.createdAt)}
        </p>
      </div>

      <div className="hidden flex-col items-end gap-1.5 sm:flex">
        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium">
          {ROLE_LABELS[user.role]}
        </span>
        {!user.isActive && (
          <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-medium text-destructive">
            Suspendu
          </span>
        )}
      </div>

      <Button
        variant="outline"
        disabled={isSelf}
        onClick={() =>
          user.isActive ? setConfirming(true) : setActive.mutate({ id: user.id, isActive: true })
        }
      >
        {user.isActive ? "Suspendre" : setActive.isPending ? "…" : "Réactiver"}
      </Button>

      {setActive.error && !confirming && (
        <p role="alert" className="sr-only">
          {getErrorMessage(setActive.error)}
        </p>
      )}

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Suspendre ${name} ?`}
        description="Cette personne ne pourra plus se connecter. Vous pourrez réactiver son compte à tout moment."
        confirmLabel="Suspendre"
        pending={setActive.isPending}
        onConfirm={() =>
          setActive.mutate(
            { id: user.id, isActive: false },
            { onSettled: () => setConfirming(false) },
          )
        }
      />
    </article>
  );
}
