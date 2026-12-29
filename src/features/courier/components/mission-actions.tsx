"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Navigation, Package, RotateCcw, TriangleAlert } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/api/errors";
import { formatPrice } from "../labels";
import { useReportIncident, useUpdateMissionStatus } from "../queries";
import type { Mission } from "../types";

const ACTION_ICONS = {
  ASSIGNED: Package,
  PICKED_UP: Navigation,
  IN_TRANSIT: Check,
  INCIDENT: RotateCcw,
} as const;

const ACTION_LABELS = {
  ASSIGNED: "J'ai récupéré le colis",
  PICKED_UP: "Je pars livrer",
  IN_TRANSIT: "Colis remis au destinataire",
  INCIDENT: "Reprendre la livraison",
} as const;

const EASE = [0.22, 1, 0.36, 1] as const;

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

  const codeComplete = /^\d{4}$/.test(code);
  const blocked = (needsCash && !cash) || (needsCode && !codeComplete);
  const ActionIcon = ACTION_ICONS[mission.status];
  const label = ACTION_LABELS[mission.status];
  const canPress = !busy && !blocked;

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
    <div className="space-y-4 border-t border-foreground/5 pt-4">
      {needsCode && (
        <motion.div
          animate={{
            borderColor: codeComplete
              ? "rgb(16 185 129 / 0.4)"
              : "rgb(255 196 0 / 0.3)",
            backgroundColor: codeComplete
              ? "rgb(16 185 129 / 0.05)"
              : "rgb(255 196 0 / 0.05)",
          }}
          transition={{ duration: 0.25 }}
          className="rounded-xl border p-4"
        >
          <label htmlFor={codeId} className="text-sm font-medium">
            Code de réception
          </label>
          <div className="mt-2 flex items-center gap-3">
            <Input
              id={codeId}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={4}
              placeholder="0000"
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
              className="h-12 w-32 text-center font-mono text-xl tabular-nums tracking-[0.4em]"
              aria-describedby={`${codeId}-hint`}
            />
            <AnimatePresence>
              {codeComplete && (
                <motion.span
                  key="check"
                  initial={{ opacity: 0, scale: 0, rotate: -90 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 25 }}
                  className="flex size-8 items-center justify-center rounded-full bg-success/15 text-success"
                >
                  <Check className="size-4" aria-hidden />
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <p id={`${codeId}-hint`} className="mt-2 text-xs text-muted-foreground">
            Demandez les 4 chiffres au destinataire. Après plusieurs erreurs, signalez un incident.
          </p>
        </motion.div>
      )}

      {needsCash && (
        <motion.label
          htmlFor={cashId}
          animate={{
            borderColor: cash ? "rgb(255 196 0)" : "rgb(0 0 0 / 0.1)",
            backgroundColor: cash ? "rgb(255 196 0 / 0.05)" : "rgb(0 0 0 / 0)",
          }}
          whileHover={!cash ? { borderColor: "rgb(255 196 0 / 0.4)" } : undefined}
          transition={{ duration: 0.2 }}
          className="flex cursor-pointer items-start gap-3 rounded-xl border p-3.5"
        >
          <input
            id={cashId}
            type="checkbox"
            checked={cash}
            onChange={(event) => setCash(event.target.checked)}
            className="mt-0.5 size-4 accent-brand"
          />
          <span className="text-sm">
            <span className="block font-medium">J&apos;ai encaissé {amount}</span>
            <span className="block text-xs text-muted-foreground">
              {cashOnPickup ? "auprès de la boutique" : "auprès du destinataire"}
            </span>
          </span>
        </motion.label>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {getErrorMessage(error)}
        </p>
      )}

      <div className="space-y-2">
        <motion.div
          whileTap={canPress ? { scale: 0.98 } : undefined}
          whileHover={canPress ? { scale: 1.01 } : undefined}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <Button
            variant="brand"
            size="xl"
            className="w-full"
            disabled={!canPress}
            onClick={advance}
          >
            <ActionIcon aria-hidden />
            {status.isPending ? "Un instant…" : label}
          </Button>
        </motion.div>
        <AnimatePresence>
          {!busy && blocked && (
            <motion.p
              key="hint"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="text-center text-xs text-muted-foreground"
            >
              {needsCode && !codeComplete
                ? "Entrez le code à 4 chiffres pour continuer."
                : needsCash && !cash
                  ? "Confirmez l'encaissement pour continuer."
                  : ""}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {mission.status !== "INCIDENT" && (
        <AnimatePresence mode="wait" initial={false}>
          {reporting ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="overflow-hidden"
            >
              <div className="space-y-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
                <div>
                  <label htmlFor={noteId} className="text-sm font-medium">
                    Que se passe-t-il ?
                  </label>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Le support LAFF sera notifié.
                  </p>
                </div>
                <Textarea
                  id={noteId}
                  rows={3}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Destinataire injoignable, adresse introuvable, colis abîmé…"
                />
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setReporting(false)}
                    disabled={busy}
                  >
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
            </motion.div>
          ) : (
            <motion.button
              key="trigger"
              type="button"
              onClick={() => setReporting(true)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="mx-auto flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-destructive"
            >
              <TriangleAlert className="size-4" aria-hidden />
              Signaler un incident
            </motion.button>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}