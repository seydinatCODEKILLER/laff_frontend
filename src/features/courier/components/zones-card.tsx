// src/features/courier/components/zones-card.tsx
"use client";

import { Check, Save } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { useSetZones } from "../queries";

interface ZonesCardProps {
  zones: { id: string; name: string }[];
  selectedIds: string[];
}

export function ZonesCard({ zones, selectedIds }: ZonesCardProps) {
  const [selected, setSelected] = useState(() => new Set(selectedIds));
  const save = useSetZones();
  const dirty = selected.size !== selectedIds.length || selectedIds.some((id) => !selected.has(id));

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function reset() {
    setSelected(new Set(selectedIds));
  }

  return (
    <section className="rounded-2xl bg-card ring-1 ring-foreground/10">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-foreground/5 p-6 sm:p-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-lg font-bold font-stretch-94%">
              Mes zones de collecte
            </h2>
            {zones.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium tabular-nums">
                {selected.size} sélectionnée{selected.size > 1 ? "s" : ""}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Vous ne recevez que les livraisons dont le colis est à récupérer dans l&apos;une de ces
            zones.
          </p>
        </div>
      </header>

      <div className="p-6 sm:p-8">
        {zones.length === 0 ? (
          <p className="rounded-xl border border-dashed bg-muted/30 p-4 text-sm text-muted-foreground">
            Aucune zone n&apos;est ouverte pour le moment.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2" aria-label="Zones">
            {zones.map((zone) => {
              const on = selected.has(zone.id);
              return (
                <li key={zone.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(zone.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      on
                        ? "border-brand bg-brand/10 text-foreground ring-2 ring-brand/20"
                        : "border-foreground/10 text-muted-foreground hover:border-brand/40 hover:bg-muted/40 hover:text-foreground",
                    )}
                  >
                    {on && (
                      <span
                        aria-hidden
                        className="flex size-4 items-center justify-center rounded-full bg-brand text-brand-foreground"
                      >
                        <Check className="size-2.5" />
                      </span>
                    )}
                    {zone.name}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {save.error && (
          <p
            role="alert"
            className="mt-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
          >
            {getErrorMessage(save.error)}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button
            variant="brand"
            disabled={!dirty || save.isPending}
            onClick={() => save.mutate([...selected])}
          >
            <Save aria-hidden />
            {save.isPending ? "Enregistrement…" : "Enregistrer mes zones"}
          </Button>
          {dirty && !save.isPending && (
            <Button variant="ghost" onClick={reset}>
              Annuler
            </Button>
          )}
          {selected.size === 0 && (
            <p className="text-sm text-muted-foreground">Choisissez au moins une zone.</p>
          )}
        </div>
      </div>
    </section>
  );
}
