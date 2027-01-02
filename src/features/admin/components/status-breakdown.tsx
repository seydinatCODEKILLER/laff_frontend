"use client";

import { useReducedMotion } from "framer-motion";
import { useState } from "react";
import { Cell, Pie, PieChart } from "recharts";
import { ChartContainer } from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import type { DeliveryStatusKey, PlatformStats } from "../types";

const ROWS: { keys: DeliveryStatusKey[]; label: string; color: string }[] = [
  {
    keys: ["NEW", "PENDING_CONFIRMATION"],
    label: "Nouvelles",
    color: "color-mix(in oklab, var(--muted-foreground) 35%, transparent)",
  },
  { keys: ["CONFIRMED"], label: "À attribuer", color: "var(--brand)" },
  {
    keys: ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"],
    label: "En cours",
    color: "var(--color-sky-500)",
  },
  { keys: ["INCIDENT"], label: "Incidents", color: "var(--destructive)" },
  { keys: ["DELIVERED"], label: "Livrées", color: "var(--success)" },
  { keys: ["CANCELLED"], label: "Annulées", color: "var(--muted-foreground)" },
];

export function StatusBreakdown({ stats }: { stats: PlatformStats }) {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState<string | null>(null);

  const rows = ROWS.map((row) => ({
    ...row,
    count: row.keys.reduce((sum, key) => sum + (stats.byStatus[key] ?? 0), 0),
  }));
  const slices = rows.filter((row) => row.count > 0);
  const sum = rows.reduce((total, row) => total + row.count, 0);
  const selected = rows.find((row) => row.label === active);

  return (
    <section className="rounded-3xl border border-foreground/10 bg-card p-5 sm:p-6">
      <h2 className="font-heading text-lg font-bold">Livraisons créées, par état</h2>

      <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
        <div className="relative size-48 shrink-0">
          <ChartContainer config={{}} className="size-full">
            <PieChart>
              <Pie
                data={slices.length ? slices : [{ label: "Aucune", count: 1 }]}
                dataKey="count"
                nameKey="label"
                innerRadius="74%"
                outerRadius="100%"
                paddingAngle={slices.length > 1 ? 3 : 0}
                cornerRadius={6}
                stroke="none"
                isAnimationActive={!reduceMotion}
              >
                {slices.length ? (
                  slices.map((row) => (
                    <Cell
                      key={row.label}
                      fill={row.color}
                      fillOpacity={active && active !== row.label ? 0.25 : 1}
                    />
                  ))
                ) : (
                  <Cell fill="var(--muted)" />
                )}
              </Pie>
            </PieChart>
          </ChartContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-heading text-3xl font-extrabold tabular-nums">
              {selected ? selected.count : stats.totalDeliveries}
            </span>
            <span className="text-xs text-muted-foreground">
              {selected ? selected.label : "au total"}
            </span>
          </div>
        </div>

        <ul className="w-full min-w-0 flex-1">
          {rows.map((row) => (
            <li
              key={row.label}
              onMouseEnter={() => setActive(row.label)}
              onMouseLeave={() => setActive(null)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors hover:bg-muted/60",
                row.count === 0 && "text-muted-foreground",
              )}
            >
              <span
                aria-hidden
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: row.color }}
              />
              <span className="flex-1">{row.label}</span>
              <span className="font-semibold tabular-nums">{row.count}</span>
              <span className="w-10 text-right text-xs text-muted-foreground tabular-nums">
                {sum ? Math.round((row.count / sum) * 100) : 0} %
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
