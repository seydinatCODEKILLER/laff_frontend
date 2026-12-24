"use client";

import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import { formatPrice } from "@/features/deliveries/labels";
import { cn } from "@/lib/utils";
import type { AdminZone, Tariff } from "../types";
import { TariffDialog } from "./tariff-dialog";

const pairKey = (a: string, b: string) => [a, b].sort().join(":");
const NUMBER = new Intl.NumberFormat("fr-FR");

/**
 * Grille des tarifs. Un prix vaut dans les deux sens : seule la moitié haute
 * de la grille (diagonale comprise) se règle, la moitié basse est hachurée.
 */
export function TariffMatrix({ zones, tariffs }: { zones: AdminZone[]; tariffs: Tariff[] }) {
  const [editing, setEditing] = useState<{ from: AdminZone; to: AdminZone } | null>(null);
  const active = zones.filter((zone) => zone.isActive);
  const byPair = new Map(tariffs.map((tariff) => [pairKey(tariff.zoneAId, tariff.zoneBId), tariff]));

  const total = (active.length * (active.length + 1)) / 2;
  let missing = 0;
  for (const [i, row] of active.entries()) {
    for (const col of active.slice(i)) {
      if (!byPair.has(pairKey(row.id, col.id))) missing += 1;
    }
  }

  return (
    <section className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
      <h2 className="font-heading text-xl font-bold tracking-tight">Tarifs</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Chaque case vaut dans les deux sens. Le tarif rapide est en gras, l&apos;économique en
        dessous.
      </p>

      {active.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Ajoutez une zone active pour fixer des tarifs.
        </p>
      ) : (
        <>
          {missing > 0 && (
            <p
              role="status"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-brand/50 bg-brand/10 p-3 text-sm"
            >
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                {missing} trajet{missing > 1 ? "s" : ""} sur {total} sans tarif. Les commerçants ne
                pourront pas le{missing > 1 ? "s" : ""} commander.
              </span>
            </p>
          )}

          <div className="mt-6 overflow-x-auto">
            <table className="border-separate border-spacing-1.5">
              <thead>
                <tr>
                  <td />
                  {active.map((zone) => (
                    <th
                      key={zone.id}
                      scope="col"
                      className="w-28 min-w-28 px-1 pb-1 text-left align-bottom text-sm font-medium"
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
                      className="sticky left-0 z-10 max-w-36 bg-card pr-3 text-left text-sm font-medium"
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
                              "flex h-14 w-full flex-col items-center justify-center rounded-lg text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              tariff
                                ? "bg-secondary/60 ring-1 ring-foreground/10 hover:ring-brand"
                                : "border border-dashed text-muted-foreground hover:border-brand hover:bg-brand/10",
                            )}
                          >
                            {tariff ? (
                              <>
                                <span className="font-semibold">
                                  {NUMBER.format(tariff.standardPrice)}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {NUMBER.format(tariff.economyPrice)}
                                </span>
                              </>
                            ) : (
                              <span className="text-xs">Définir</span>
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
        </>
      )}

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