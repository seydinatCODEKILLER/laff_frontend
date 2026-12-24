// src/features/pricing/admin/components/tariff-matrix.tsx
"use client";

import { TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { formatPrice } from "@/features/deliveries/labels";
import { cn } from "@/lib/utils";
import type { AdminZone, Tariff } from "../types";
import { TariffDialog } from "./tariff-dialog";

const pairKey = (a: string, b: string) => [a, b].sort().join(":");
const NUMBER = new Intl.NumberFormat("fr-FR");

export function TariffMatrix({ zones, tariffs }: { zones: AdminZone[]; tariffs: Tariff[] }) {
  const [editing, setEditing] = useState<{ from: AdminZone; to: AdminZone } | null>(null);

  const active = useMemo(
    () => zones.filter((z) => z.isActive).sort((a, b) => a.name.localeCompare(b.name, "fr")),
    [zones],
  );
  const byPair = new Map(tariffs.map((t) => [pairKey(t.zoneAId, t.zoneBId), t]));

  let missing = 0;
  for (const [i, row] of active.entries()) {
    for (const col of active.slice(i)) {
      if (!byPair.has(pairKey(row.id, col.id))) missing += 1;
    }
  }

  return (
    <section className="rounded-2xl bg-card ring-1 ring-foreground/10">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-foreground/5 p-6 sm:p-8">
        <div>
          <h2 className="font-heading text-xl font-bold tracking-tight">Grille tarifaire</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Chaque case vaut dans les deux sens. Tarif rapide en gras, économique en dessous.
          </p>
        </div>
        {missing > 0 && active.length > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-400">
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
          <>
            <div className="overflow-x-auto pb-2">
              <table className="border-separate border-spacing-1.5">
                <thead>
                  <tr>
                    <td className="w-36" />
                    {active.map((zone) => (
                      <th
                        key={zone.id}
                        scope="col"
                        className="w-28 min-w-28 px-1 pb-2 text-left align-bottom text-xs font-semibold tracking-wider text-muted-foreground uppercase"
                      >
                        <span className="block truncate" title={zone.name}>
                          {zone.name}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {active.map((row, i) => (
                    <tr key={row.id}>
                      <th
                        scope="row"
                        className="sticky left-0 z-10 max-w-36 rounded-lg bg-card px-2 py-1 pr-3 text-left text-sm font-medium"
                      >
                        <span className="block truncate" title={row.name}>
                          {row.name}
                        </span>
                      </th>
                      {active.map((col, j) => {
                        if (j < i) {
                          return (
                            <td
                              key={col.id}
                              aria-hidden="true"
                              className="rounded-lg bg-[repeating-linear-gradient(120deg,transparent_0_8px,rgba(15,27,45,0.06)_8px_9px)]"
                            />
                          );
                        }
                        const tariff = byPair.get(pairKey(row.id, col.id));
                        const label = tariff
                          ? `${row.name} et ${col.name} : ${formatPrice(tariff.standardPrice)} en rapide, ${formatPrice(tariff.economyPrice)} en économique. Modifier`
                          : `${row.name} et ${col.name} : aucun tarif. Définir`;
                        return (
                          <td key={col.id} className="p-0">
                            <button
                              type="button"
                              aria-label={label}
                              onClick={() => setEditing({ from: row, to: col })}
                              className={cn(
                                "group flex h-14 w-full flex-col items-center justify-center rounded-lg text-sm transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                tariff
                                  ? "bg-secondary/60 ring-1 ring-foreground/10 hover:bg-secondary hover:ring-brand/60"
                                  : "border border-dashed border-foreground/15 text-muted-foreground hover:border-brand hover:bg-brand/10 hover:text-foreground",
                              )}
                            >
                              {tariff ? (
                                <>
                                  <span className="font-semibold tabular-nums">
                                    {NUMBER.format(tariff.standardPrice)}
                                  </span>
                                  <span className="text-xs text-muted-foreground tabular-nums">
                                    {NUMBER.format(tariff.economyPrice)}
                                  </span>
                                </>
                              ) : (
                                <span className="text-xs font-medium opacity-70 transition-opacity group-hover:opacity-100">
                                  Définir
                                </span>
                              )}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-3 rounded border border-dashed border-foreground/20" />
                Tarif manquant
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-3 rounded bg-secondary/60 ring-1 ring-foreground/10" />
                Tarif défini
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-3 rounded bg-[repeating-linear-gradient(120deg,transparent_0_4px,rgba(15,27,45,0.06)_4px_5px)]" />
                Même paire (symétrique)
              </span>
            </div>
          </>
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
  );
}
