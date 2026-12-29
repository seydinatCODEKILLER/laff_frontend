"use client";

import { CalendarClock } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { SLOT_OPTIONS, formatTrackingDay, todayIso } from "../copy";
import { useChangeSlot } from "../queries";
import type { TrackingSlot } from "../types";

interface SlotEditorProps {
  token: string;
  scheduledDate: string | null;
  slot: TrackingSlot | null;
}

export function SlotEditor({ token, scheduledDate, slot }: SlotEditorProps) {
  const [editing, setEditing] = useState(false);
  const [date, setDate] = useState(scheduledDate?.slice(0, 10) ?? "");
  const [chosen, setChosen] = useState<TrackingSlot | null>(slot);
  const change = useChangeSlot();
  const dateId = useId();
  const current = SLOT_OPTIONS.find((option) => option.value === slot);

  function save() {
    if (!date || !chosen) return;
    change.mutate(
      { token, scheduledDate: date, slot: chosen },
      { onSuccess: () => setEditing(false) },
    );
  }

  return (
    <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
      <div className="flex items-start gap-3">
        <CalendarClock className="mt-0.5 size-5 shrink-0" aria-hidden />
        <div className="flex-1">
          <h2 className="font-heading text-lg font-bold font-stretch-94%">Créneau de livraison</h2>
          {scheduledDate && current ? (
            <p className="mt-1 text-sm text-muted-foreground">
              <span className="first-letter:uppercase">{formatTrackingDay(scheduledDate)}</span>,{" "}
              {current.label.toLowerCase()} ({current.hint})
            </p>
          ) : null}
        </div>
        {!editing && (
          <Button variant="outline" onClick={() => setEditing(true)}>
            Modifier
          </Button>
        )}
      </div>

      {editing && (
        <div className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor={dateId} className="text-sm font-medium">
              Jour
            </label>
            <Input
              id={dateId}
              type="date"
              min={todayIso()}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="max-w-52"
            />
          </div>

          <div
            role="radiogroup"
            aria-label="Moment de la journée"
            className="grid grid-cols-3 gap-2"
          >
            {SLOT_OPTIONS.map((option) => {
              const selected = chosen === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setChosen(option.value)}
                  className={cn(
                    "rounded-xl border p-3 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    selected ? "border-foreground bg-brand/20" : "hover:bg-muted/50",
                  )}
                >
                  <span className="block text-sm font-medium">{option.label}</span>
                  <span className="block text-xs text-muted-foreground">{option.hint}</span>
                </button>
              );
            })}
          </div>

          {change.error && (
            <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {getErrorMessage(change.error)}
            </p>
          )}

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setEditing(false)} disabled={change.isPending}>
              Annuler
            </Button>
            <Button variant="brand" onClick={save} disabled={change.isPending || !date || !chosen}>
              {change.isPending ? "Enregistrement…" : "Enregistrer le créneau"}
            </Button>
          </div>
        </div>
      )}
      <p className="mt-4 text-xs text-muted-foreground">
        Vous pouvez changer le créneau tant qu&apos;aucun livreur n&apos;est assigné.
      </p>
    </section>
  );
}
