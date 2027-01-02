"use client";

import { CalendarClock, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { getErrorMessage } from "@/lib/api/errors";
import { SLOT_TITLES } from "@/features/pricing/types";
import type { TimeSlot } from "@/features/deliveries/types";
import { useSaveZoneSlots, useZoneSlotsConfig } from "../queries";
import type { AdminZone } from "../types";

/** Modification en cours d'une ligne de créneau. */
type SlotEdit = Partial<{ enabled: boolean; startTime: string; endTime: string }>;

const toMinutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

/** Horaires standard d'un créneau. */
const DEFAULT_TIMES: Record<TimeSlot, { startTime: string; endTime: string }> = {
  MORNING: { startTime: "08:00", endTime: "12:00" },
  AFTERNOON: { startTime: "12:00", endTime: "16:00" },
  EVENING: { startTime: "16:00", endTime: "20:00" },
};

/**
 * Configuration des créneaux d'une zone : lesquels sont proposés au mode
 * économique, et leurs horaires. La liste enregistrée remplace tout — une
 * zone propose au moins un créneau.
 */
export function ZoneSlotsDialog({ zone, onClose }: { zone: AdminZone; onClose: () => void }) {
  const router = useRouter();
  const config = useZoneSlotsConfig(zone.id);
  const save = useSaveZoneSlots();
  /** Recouvrements locaux : la configuration du serveur reste la base. */
  const [edits, setEdits] = useState<Record<string, SlotEdit>>({});

  // Les lignes affichées : configuration du serveur + modifications locales.
  const drafts = config.data?.slots.map((slot) => ({ ...slot, ...edits[slot.slot] })) ?? [];

  const invalid = drafts.some(
    (draft) => draft.enabled && toMinutes(draft.startTime) >= toMinutes(draft.endTime),
  );
  const noneEnabled = drafts.length > 0 && !drafts.some((draft) => draft.enabled);

  function update(slot: TimeSlot, changes: SlotEdit) {
    setEdits((current) => ({
      ...current,
      [slot]: { ...current[slot], ...changes },
    }));
  }

  function resetToDefaults() {
    setEdits(
      Object.fromEntries(
        (["MORNING", "AFTERNOON", "EVENING"] as TimeSlot[]).map((slot) => [
          slot,
          { enabled: true, ...DEFAULT_TIMES[slot] },
        ]),
      ),
    );
  }

  function onSubmit() {
    save.mutate(
      {
        zoneId: zone.id,
        slots: drafts
          .filter((draft) => draft.enabled)
          .map(({ slot, startTime, endTime }) => ({ slot, startTime, endTime })),
      },
      {
        onSuccess: () => {
          toast.success("Créneaux enregistrés");
          onClose();
          router.refresh();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  }

  const pending = save.isPending;

  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent className="gap-5 p-6 sm:max-w-md">
        <DialogHeader className="gap-1">
          <span className="mb-2 flex size-11 items-center justify-center rounded-xl bg-brand/15">
            <CalendarClock className="size-5" aria-hidden />
          </span>
          <DialogTitle className="text-lg font-semibold">Créneaux de « {zone.name} »</DialogTitle>
          <DialogDescription>
            Les créneaux du mode économique pour les livraisons vers cette zone, et leurs horaires
            (heure du Sénégal). Sans configuration, les créneaux standard s&apos;appliquent.
          </DialogDescription>
        </DialogHeader>

        {config.isPending ? (
          <div
            role="status"
            className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground"
          >
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Chargement de la configuration…
          </div>
        ) : config.error ? (
          <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            {getErrorMessage(config.error)}
          </p>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              onSubmit();
            }}
            noValidate
            className="space-y-4"
          >
            <ul className="space-y-2">
              {drafts.map((draft) => (
                <li
                  key={draft.slot}
                  className="rounded-2xl border border-foreground/10 p-3"
                  aria-label={SLOT_TITLES[draft.slot]}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-3">
                      <Switch
                        checked={draft.enabled}
                        onCheckedChange={(enabled) => update(draft.slot, { enabled })}
                        aria-label={`Créneau ${SLOT_TITLES[draft.slot]} proposé`}
                      />
                      <span className="text-sm font-medium">{SLOT_TITLES[draft.slot]}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <Input
                        type="time"
                        step={300}
                        value={draft.startTime}
                        disabled={!draft.enabled}
                        onChange={(event) => update(draft.slot, { startTime: event.target.value })}
                        aria-label={`Début du créneau ${SLOT_TITLES[draft.slot]}`}
                        className="h-9 w-26 px-2 text-sm tabular-nums"
                      />
                      <span aria-hidden className="text-xs text-muted-foreground">
                        →
                      </span>
                      <Input
                        type="time"
                        step={300}
                        value={draft.endTime}
                        disabled={!draft.enabled}
                        onChange={(event) => update(draft.slot, { endTime: event.target.value })}
                        aria-label={`Fin du créneau ${SLOT_TITLES[draft.slot]}`}
                        className="h-9 w-26 px-2 text-sm tabular-nums"
                      />
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            {invalid && (
              <p role="alert" className="text-xs text-destructive">
                Un créneau proposé doit finir après avoir commencé.
              </p>
            )}
            {noneEnabled && (
              <p role="alert" className="text-xs text-destructive">
                Proposez au moins un créneau : sans créneau, la zone ne permet plus de livraison
                économique.
              </p>
            )}
            {save.error && (
              <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
                {getErrorMessage(save.error)}
              </p>
            )}

            <div className="flex items-center justify-between gap-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetToDefaults}
                disabled={pending}
              >
                Valeurs standard
              </Button>
              <span className="flex gap-3">
                <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
                  Annuler
                </Button>
                <Button type="submit" variant="brand" disabled={pending || invalid || noneEnabled}>
                  {pending ? "Enregistrement…" : "Enregistrer"}
                </Button>
              </span>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
