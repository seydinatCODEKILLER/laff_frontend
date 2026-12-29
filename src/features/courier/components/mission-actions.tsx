"use client";

import { TriangleAlert } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/api/errors";
import { formatPrice } from "../labels";
import { useReportIncident, useUpdateMissionStatus } from "../queries";
import type { Mission } from "../types";

/** Une seule action principale à la fois, celle qui fait avancer la mission */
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
  const amount = formatPrice(mission.price);
  const error = status.error ?? incident.error;
  const busy = status.isPending || incident.isPending;

  const cashOnPickup = mission.status === "ASSIGNED" && mission.cashPayer === "SHOP";
  const cashOnDelivery = mission.status === "IN_TRANSIT" && mission.cashPayer === "RECIPIENT";
  const needsCash = cashOnPickup || cashOnDelivery;
  const needsCode = mission.status === "IN_TRANSIT";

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

  const label = {
    ASSIGNED: "J'ai récupéré le colis",
    PICKED_UP: "Je pars livrer",
    IN_TRANSIT: "Colis remis au destinataire",
    INCIDENT: "Reprendre la livraison",
  }[mission.status];

  const blocked = (needsCash && !cash) || (needsCode && !/^\d{4}$/.test(code));

  return (
    <div className="space-y-4">
      {needsCode && (
        <div className="space-y-1.5">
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
            className="h-12 w-32 text-center font-mono text-xl tracking-[0.4em]"
          />
          <p className="text-xs text-muted-foreground">
            Demandez les 4 chiffres au destinataire. Après plusieurs erreurs, signalez un incident.
          </p>
        </div>
      )}

      {needsCash && (
        <label htmlFor={cashId} className="flex items-start gap-3 rounded-xl bg-muted/60 p-3.5">
          <input
            id={cashId}
            type="checkbox"
            checked={cash}
            onChange={(event) => setCash(event.target.checked)}
            className="mt-0.5 size-4 accent-foreground"
          />
          <span className="text-sm">
            J&apos;ai encaissé <strong>{amount}</strong>{" "}
            {cashOnPickup ? "auprès de la boutique" : "auprès du destinataire"}
          </span>
        </label>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {getErrorMessage(error)}
        </p>
      )}

      <Button
        variant="brand"
        size="xl"
        className="w-full"
        disabled={busy || blocked}
        onClick={advance}
      >
        {status.isPending ? "Un instant…" : label}
      </Button>

      {mission.status !== "INCIDENT" &&
        (reporting ? (
          <div className="space-y-2 rounded-xl border border-destructive/40 p-3.5">
            <label htmlFor={noteId} className="text-sm font-medium">
              Que se passe-t-il ?
            </label>
            <textarea
              id={noteId}
              rows={3}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Destinataire injoignable, adresse introuvable, colis abîmé…"
              className="w-full resize-none rounded-lg border bg-transparent px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm"
            />
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setReporting(false)} disabled={busy}>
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
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-destructive hover:underline"
          >
            <TriangleAlert className="size-4" aria-hidden />
            Signaler un incident
          </button>
        ))}
    </div>
  );
}
