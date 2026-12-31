"use client";

import { motion, MotionConfig } from "framer-motion";
import { Plus, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { formatPrice } from "@/features/deliveries/labels";
import type { AdminZone, Tariff } from "../types";
import { TariffDialog } from "./tariff-dialog";

const pairKey = (a: string, b: string) => [a, b].sort().join(":");
const NUMBER = new Intl.NumberFormat("fr-FR");

export function TariffMatrix({ zones, tariffs }: { zones: AdminZone[]; tariffs: Tariff[] }) {
  const [editing, setEditing] = useState<{ from: AdminZone; to: AdminZone } | null>(null);
  const active = zones
    .filter((z) => z.isActive)
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
  const byPair = new Map(tariffs.map((t) => [pairKey(t.zoneAId, t.zoneBId), t]));
  const missing = active.reduce(
    (sum, row, i) =>
      sum + active.slice(i).filter((col) => !byPair.has(pairKey(row.id, col.id))).length,
    0,
  );

  return (
    <MotionConfig reducedMotion="user">
      <section className="rounded-3xl bg-card ring-1 ring-foreground/10">
        <header className="flex flex-wrap items-start justify-between gap-3 p-6 pb-0 sm:p-8 sm:pb-0">
          <div>
            <h2 className="font-heading text-xl font-bold tracking-tight">Grille tarifaire</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Chaque prix vaut dans les deux sens. Cliquez sur une case pour le modifier.
            </p>
          </div>
          {missing > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-3 py-1.5 text-xs font-medium">
              <TriangleAlert className="size-3.5" aria-hidden />
              {missing} à compléter
            </span>
          )}
        </header>

        <div className="p-6 sm:p-8">
          {active.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Ajoutez une zone active pour fixer des tarifs.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table
                className="w-full table-fixed border-separate border-spacing-2"
                style={{ minWidth: `${10 + active.length * 8}rem` }}
              >
                <thead>
                  <tr>
                    <td className="w-40" />
                    {active.map((zone) => (
                      <th
                        key={zone.id}
                        scope="col"
                        title={zone.name}
                        className="truncate rounded-xl bg-sidebar px-3 py-3 text-sm font-semibold text-sidebar-foreground"
                      >
                        {zone.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {active.map((row, i) => (
                    <tr key={row.id}>
                      <th
                        scope="row"
                        title={row.name}
                        className="sticky left-0 z-10 truncate rounded-xl bg-secondary px-3 text-left text-sm font-semibold"
                      >
                        {row.name}
                      </th>
                      {active.map((col, j) => {
                        // Moitié inférieure : la paire est déjà affichée au-dessus
                        if (j < i) {
                          return (
                            <td key={col.id} aria-hidden className="rounded-2xl bg-muted/30" />
                          );
                        }
                        const tariff = byPair.get(pairKey(row.id, col.id));
                        const label = tariff
                          ? `${row.name} et ${col.name} : ${formatPrice(tariff.standardPrice)} en rapide, ${formatPrice(tariff.economyPrice)} en économique. Modifier`
                          : `${row.name} et ${col.name} : aucun tarif. Définir`;

                        return (
                          <td key={col.id} className="p-0">
                            <motion.button
                              type="button"
                              aria-label={label}
                              onClick={() => setEditing({ from: row, to: col })}
                              whileHover={{ y: -3 }}
                              whileTap={{ scale: 0.96 }}
                              className={
                                tariff
                                  ? "flex h-20 w-full flex-col items-center justify-center rounded-2xl bg-card shadow-sm ring-1 ring-foreground/10 outline-none hover:ring-brand focus-visible:ring-2 focus-visible:ring-ring"
                                  : "flex h-20 w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-brand/50 bg-brand/5 text-sm font-medium outline-none hover:bg-brand/15 focus-visible:ring-2 focus-visible:ring-ring"
                              }
                            >
                              {tariff ? (
                                <>
                                  <span className="font-heading text-xl font-bold tabular-nums">
                                    {NUMBER.format(tariff.standardPrice)}
                                  </span>
                                  <span className="text-xs text-muted-foreground tabular-nums">
                                    Éco {NUMBER.format(tariff.economyPrice)}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Plus className="size-4" aria-hidden />
                                  Définir
                                </>
                              )}
                            </motion.button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {editing && (
          <TariffDialog
            key={pairKey(editing.from.id, editing.to.id)}
            from={editing.from}
            to={editing.to}
            tariff={byPair.get(pairKey(editing.from.id, editing.to.id))}
            onClose={() => setEditing(null)}
          />
        )}
      </section>
    </MotionConfig>
  );
}