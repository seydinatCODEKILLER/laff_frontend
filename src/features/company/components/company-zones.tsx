"use client";

import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { useSetCompanyZones } from "../queries";

interface Props {
  companyId: string;
  zones: { id: string; name: string }[];
  selectedIds: string[];
}

export function CompanyZones({ companyId, zones, selectedIds }: Props) {
  const [selected, setSelected] = useState(() => new Set(selectedIds));
  const save = useSetCompanyZones();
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
    <section className="max-w-3xl rounded-2xl bg-card p-5 shadow-sm shadow-foreground/5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-heading text-lg font-bold">Zones de collecte</h2>
        {zones.length > 0 && (
          <p className="shrink-0 text-sm tabular-nums text-muted-foreground">
            {selected.size} sur {zones.length}
          </p>
        )}
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        LAFF ne vous propose que les livraisons dont le colis est à récupérer dans ces zones.
      </p>

      {zones.length === 0 ? (
        <p className="mt-5 rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground">
          Aucune zone n’est ouverte pour le moment.
        </p>
      ) : (
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Zones">
          {zones.map((zone) => {
            const on = selected.has(zone.id);
            const Icon = on ? Check : Plus;
            return (
              <li key={zone.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(zone.id)}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                    on
                      ? "bg-brand text-brand-foreground"
                      : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  {zone.name}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {save.error && (
        <p role="alert" className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {getErrorMessage(save.error)}
        </p>
      )}

      {dirty && (
        <div className="mt-5 flex justify-end gap-2 border-t border-foreground/5 pt-4">
          <Button
            variant="ghost"
            size="lg"
            className="rounded-full"
            disabled={save.isPending}
            onClick={() => setSelected(new Set(selectedIds))}
          >
            Annuler
          </Button>
          <Button
            variant="brand"
            size="lg"
            className="rounded-full"
            disabled={save.isPending}
            onClick={() => save.mutate({ id: companyId, zoneIds: [...selected] })}
          >
            {save.isPending ? "Enregistrement…" : "Enregistrer les zones"}
          </Button>
        </div>
      )}
    </section>
  );
}