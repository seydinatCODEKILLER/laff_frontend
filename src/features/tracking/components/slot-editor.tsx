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
    <section className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/15">
          <CalendarClock className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xs text-muted-foreground">Créneau de livraison</h2>
          {scheduledDate && current && (
            <p className="font-medium">
              <span className="inline-block first-letter:uppercase">
                {formatTrackingDay(scheduledDate)}
              </span>
              , {current.label.toLowerCase()} ({current.hint})
            </p>
          )}
        </div>
        {!editing && (
          <Button variant="outline" className="rounded-full" onClick={() => setEditing(true)}>
            Modifier
          </Button>
        )}
      </div>

      {editing && (
        <div className="mt-5 space-y-3">
          <label htmlFor={dateId} className="block text-sm font-medium">
            Jour
          </label>
          <Input
            id={dateId}
            type="date"
            min={todayIso()}
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="h-12 rounded-2xl"
          />
          <div role="radiogroup" aria-label="Moment de la journée" className="grid grid-cols-3 gap-2">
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
                    "rounded-2xl p-3 text-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                    selected ? "bg-brand text-brand-foreground" : "bg-muted/60 hover:bg-muted",
                  )}
                >
                  <span className="block text-sm font-semibold">{option.label}</span>
                  <span className="block text-xs opacity-70">{option.hint}</span>
                </button>
              );
            })}
          </div>

          {change.error && (
            <p role="alert" className="rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">
              {getErrorMessage(change.error)}
            </p>
          )}

          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="lg"
              className="rounded-full"
              onClick={() => setEditing(false)}
              disabled={change.isPending}
            >
              Annuler
            </Button>
            <Button
              variant="brand"
              size="lg"
              className="flex-1 rounded-full"
              onClick={save}
              disabled={change.isPending || !date || !chosen}
            >
              {change.isPending ? "Enregistrement…" : "Enregistrer le créneau"}
            </Button>
          </div>
        </div>
      )}
      <p className="mt-3 text-xs text-muted-foreground">
        Vous pouvez changer le créneau tant qu’aucun livreur n’est assigné.
      </p>
    </section>
  );
}