"use client";

import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { useSetZones } from "../queries";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";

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
    <section className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5 sm:p-7">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-heading text-lg font-bold">Mes zones de collecte</h2>
        {zones.length > 0 && (
          <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
            {selected.size} sur {zones.length}
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Vous ne recevez que les livraisons dont le colis est à récupérer dans l’une de ces zones.
      </p>

      {zones.length === 0 ? (
        <p className="mt-5 rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
          Aucune zone n’est ouverte pour le moment.
        </p>
      ) : (
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Zones">
          {zones.map((zone) => {
            const on = selected.has(zone.id);
            const Icon = on ? Check : Plus;
            return (
              <li key={zone.id}>
                <MotionConfig reducedMotion="user">
                  <motion.button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(zone.id)}
                    whileTap={{ scale: 0.92 }}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      on
                        ? "border-brand bg-brand text-brand-foreground"
                        : "border-dashed text-muted-foreground hover:border-brand hover:text-foreground",
                    )}
                  >
                    <Icon aria-hidden className="size-4" />
                    {zone.name}
                  </motion.button>
                </MotionConfig>
              </li>
            );
          })}
        </ul>
      )}

      {save.error && (
        <p role="alert" className="mt-4 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">
          {getErrorMessage(save.error)}
        </p>
      )}

      {zones.length > 0 && selected.size === 0 && (
        <p className="mt-4 text-sm text-muted-foreground">Choisissez au moins une zone.</p>
      )}

      <MotionConfig reducedMotion="user">
        <AnimatePresence>
          {dirty && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="mt-5 flex gap-2"
            >
              <Button
                variant="brand"
                size="lg"
                className="flex-1 rounded-full"
                disabled={save.isPending || selected.size === 0}
                onClick={() => save.mutate([...selected])}
              >
                {save.isPending ? "Enregistrement…" : "Enregistrer mes zones"}
              </Button>
              {!save.isPending && (
                <Button variant="ghost" size="lg" className="rounded-full" onClick={reset}>
                  Annuler
                </Button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </section>
  );
}
