"use client";

import { Check, Navigation, Package, RotateCcw, TriangleAlert } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { formatPrice } from "../labels";
import { useReportIncident, useUpdateMissionStatus } from "../queries";
import type { Mission } from "../types";

const ACTIONS = {
  ASSIGNED: { icon: Package, label: "J'ai récupéré le colis" },
  PICKED_UP: { icon: Navigation, label: "Je pars livrer" },
  IN_TRANSIT: { icon: Check, label: "Colis remis au destinataire" },
  INCIDENT: { icon: RotateCcw, label: "Reprendre la livraison" },
} as const;

export function MissionActions({ mission }: { mission: Mission }) {
  const status = useUpdateMissionStatus();
  const incident = useReportIncident();
  const [cash, setCash] = useState(false);
  const [code, setCode] = useState("");
  const [reporting, setReporting] = useState(false);
  const [note, setNote] = useState("");
  const cashId = useId();
  const codeId = useId();
  const noteId = useId();

  const { id } = mission;
  const error = status.error ?? incident.error;
  const busy = status.isPending || incident.isPending;

  const cashOnPickup = mission.status === "ASSIGNED" && mission.cashPayer === "SHOP";
  const cashOnDelivery = mission.status === "IN_TRANSIT" && mission.cashPayer === "RECIPIENT";
  const needsCash = cashOnPickup || cashOnDelivery;
  const needsCode = mission.status === "IN_TRANSIT";

  const codeComplete = /^\d{4}$/.test(code);
  const blocked = (needsCash && !cash) || (needsCode && !codeComplete);
  const { icon: ActionIcon, label } = ACTIONS[mission.status];

  function advance() {
    if (mission.status === "ASSIGNED") {
      status.mutate({ id, status: "PICKED_UP", cashCollected: needsCash ? cash : undefined });
    } else if (mission.status === "IN_TRANSIT") {
      status.mutate({
        id,
        status: "DELIVERED",
        code,
        cashCollected: needsCash ? cash : undefined,
      });
    } else {
      status.mutate({ id, status: "IN_TRANSIT" });
    }
  }

  return (
    <div className="mt-5 space-y-3">
      {needsCode && (
        <div
          className={cn(
            "rounded-2xl p-4 text-center transition-colors",
            codeComplete ? "bg-success/10" : "bg-muted/50",
          )}
        >
          <label htmlFor={codeId} className="text-sm font-medium">
            Code de réception
          </label>
          <Input
            id={codeId}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={4}
            placeholder="0000"
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
            className="mx-auto mt-2 h-14 w-44 rounded-2xl bg-card text-center font-mono text-2xl tracking-[0.5em]"
            aria-describedby={`${codeId}-hint`}
          />
          <p id={`${codeId}-hint`} className="mt-2 text-xs text-muted-foreground">
            Demandez les 4 chiffres au destinataire. Après plusieurs erreurs, signalez un incident.
          </p>
        </div>
      )}

      {needsCash && (
        <label
          htmlFor={cashId}
          className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-muted/50 p-4"
        >
          <span className="text-sm">
            <span className="block font-medium">J’ai encaissé {formatPrice(mission.price)}</span>
            <span className="block text-xs text-muted-foreground">
              {cashOnPickup ? "auprès de la boutique" : "auprès du destinataire"}
            </span>
          </span>
          <Switch id={cashId} checked={cash} onCheckedChange={setCash} />
        </label>
      )}

      {error && (
        <p role="alert" className="rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">
          {getErrorMessage(error)}
        </p>
      )}

      <Button
        variant="brand"
        size="xl"
        className="w-full rounded-full transition-transform active:scale-[0.98]"
        disabled={busy || blocked}
        onClick={advance}
      >
        <ActionIcon aria-hidden />
        {status.isPending ? "Un instant…" : label}
      </Button>
      {!busy && blocked && (
        <p className="text-center text-xs text-muted-foreground">
          {needsCode && !codeComplete
            ? "Entrez le code à 4 chiffres pour continuer."
            : "Confirmez l’encaissement pour continuer."}
        </p>
      )}

      {mission.status !== "INCIDENT" &&
        (reporting ? (
          <div className="space-y-3 rounded-2xl bg-destructive/5 p-4">
            <label htmlFor={noteId} className="block text-sm font-medium">
              Que se passe-t-il ?
            </label>
            <Textarea
              id={noteId}
              rows={3}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Destinataire injoignable, adresse introuvable, colis abîmé…"
              className="rounded-xl bg-card"
            />
            <p className="text-xs text-muted-foreground">Le support LAFF sera notifié.</p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" disabled={busy} onClick={() => setReporting(false)}>
                Annuler
              </Button>
              <Button
                variant="destructive"
                disabled={busy || note.trim().length === 0}
                onClick={() => incident.mutate({ id, note: note.trim() })}
              >
                {incident.isPending ? "Envoi…" : "Signaler l'incident"}
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setReporting(true)}
            className="mx-auto flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm text-muted-foreground hover:text-destructive"
          >
            <TriangleAlert className="size-4" aria-hidden />
            Signaler un incident
          </button>
        ))}
    </div>
  );
}
