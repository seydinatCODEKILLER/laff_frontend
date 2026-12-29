"use client";

import { Check } from "lucide-react";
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

  return (
    <section className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
      <h2 className="font-heading text-lg font-bold font-stretch-94%">Mes zones de collecte</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Vous ne recevez que les livraisons dont le colis est à récupérer dans l&apos;une de ces
        zones.
      </p>

      {zones.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Aucune zone n&apos;est ouverte pour le moment.
        </p>
      ) : (
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Zones">
          {zones.map((zone) => {
            const on = selected.has(zone.id);
            return (
              <li key={zone.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(zone.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    on
                      ? "border-foreground bg-brand/20"
                      : "text-muted-foreground hover:bg-muted/60",
                  )}
                >
                  {on && <Check className="size-3.5" aria-hidden />}
                  {zone.name}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {save.error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {getErrorMessage(save.error)}
        </p>
      )}
      <div className="mt-5 flex items-center gap-3">
        <Button
          variant="brand"
          disabled={!dirty || save.isPending}
          onClick={() => save.mutate([...selected])}
        >
          {save.isPending ? "Enregistrement…" : "Enregistrer mes zones"}
        </Button>
        {selected.size === 0 && (
          <p className="text-sm text-muted-foreground">Choisissez au moins une zone.</p>
        )}
      </div>
    </section>
  );
}
