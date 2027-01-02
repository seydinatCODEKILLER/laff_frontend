"use client";

import { motion, MotionConfig } from "framer-motion";
import { CalendarClock } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TimeSlot } from "@/features/deliveries/types";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { useChangeSlot } from "../queries";

/** Un créneau proposé au choix du destinataire. */
export interface SlotOption {
  value: TimeSlot;
  label: string;
  hint: string;
}

/** La date de livraison est un jour civil : lue en UTC pour ne pas la décaler. */
const dayFormat = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
const formatDay = (iso: string) => dayFormat.format(new Date(iso));

/** Aujourd'hui, AAAA-MM-JJ : borne minimale du sélecteur de date. */
const todayIso = () => new Date().toISOString().slice(0, 10);

interface ClientSlotEditorProps {
  deliveryId: string;
  scheduledDate: string | null;
  slot: TimeSlot | null;
  /** Créneaux proposés par la zone de destination (défaut : les standards). */
  slotOptions?: SlotOption[];
}

/** Replanification du créneau économique, avant l'attribution du livreur. */
export function ClientSlotEditor({
  deliveryId,
  scheduledDate,
  slot,
  slotOptions = [
    { value: "MORNING", label: "Matin", hint: "08 h – 12 h" },
    { value: "AFTERNOON", label: "Après-midi", hint: "12 h – 16 h" },
    { value: "EVENING", label: "Soir", hint: "16 h – 20 h" },
  ],
}: ClientSlotEditorProps) {
  const [editing, setEditing] = useState(false);
  const [date, setDate] = useState(scheduledDate?.slice(0, 10) ?? "");
  const [chosen, setChosen] = useState<TimeSlot | null>(slot);
  const change = useChangeSlot();
  const dateId = useId();
  const current = slotOptions.find((option) => option.value === slot);

  function save() {
    if (!date || !chosen) return;
    change.mutate(
      { deliveryId, scheduledDate: date, slot: chosen },
      { onSuccess: () => setEditing(false) },
    );
  }

  return (
    <section className="rounded-3xl bg-card p-5 ring-1 ring-foreground/10">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/15">
          <CalendarClock className="size-5" aria-hidden />
        </span>
        <div className="flex-1">
          <h2 className="font-heading text-lg font-bold font-stretch-94%">Créneau de livraison</h2>
          {scheduledDate && current ? (
            <p className="mt-1 text-sm text-muted-foreground">
              <span className="first-letter:uppercase">{formatDay(scheduledDate)}</span>,{" "}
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
        <MotionConfig reducedMotion="user">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 space-y-4"
          >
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
              className={cn("grid gap-2", slotOptions.length >= 3 ? "grid-cols-3" : "grid-cols-2")}
            >
              {slotOptions.map((option) => {
                const selected = chosen === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setChosen(option.value)}
                    className={cn(
                      "rounded-2xl border p-3 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected ? "border-brand bg-brand/20" : "hover:bg-muted/50",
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
              <Button
                variant="outline"
                onClick={() => setEditing(false)}
                disabled={change.isPending}
              >
                Annuler
              </Button>
              <Button
                variant="brand"
                onClick={save}
                disabled={change.isPending || !date || !chosen}
              >
                {change.isPending ? "Enregistrement…" : "Enregistrer le créneau"}
              </Button>
            </div>
          </motion.div>
        </MotionConfig>
      )}
      <p className="mt-4 text-xs text-muted-foreground">
        Vous pouvez changer le créneau tant qu&apos;aucun livreur n&apos;est assigné.
      </p>
    </section>
  );
}
