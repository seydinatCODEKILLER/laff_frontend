"use client";

import { MapPinned, Tag, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AdminZone, Tariff } from "../types";

const pairKey = (a: string, b: string) => [a, b].sort().join(":");

interface TariffOverviewProps {
  zones: AdminZone[];
  tariffs: Tariff[];
}

export function TariffOverview({ zones, tariffs }: TariffOverviewProps) {
  const active = zones.filter((z) => z.isActive);
  const total = (active.length * (active.length + 1)) / 2;
  const byPair = new Map(tariffs.map((t) => [pairKey(t.zoneAId, t.zoneBId), t]));

  let covered = 0;
  for (const [i, row] of active.entries()) {
    for (const col of active.slice(i)) {
      if (byPair.has(pairKey(row.id, col.id))) covered += 1;
    }
  }
  const missing = total - covered;
  const inactive = zones.length - active.length;

  const stats = [
    {
      label: "Zones actives",
      value: active.length,
      hint:
        inactive > 0
          ? `${inactive} désactivée${inactive > 1 ? "s" : ""}`
          : zones.length === 0
            ? "Aucune zone"
            : "Toutes actives",
      icon: MapPinned,
      tone: "default" as const,
    },
    {
      label: "Trajets tarifés",
      value: covered,
      hint: `sur ${total} possible${total > 1 ? "s" : ""}`,
      icon: Tag,
      tone: "brand" as const,
    },
    {
      label: "Trajets sans tarif",
      value: missing,
      hint: missing === 0 ? "Tout est couvert" : "À compléter",
      icon: TriangleAlert,
      tone: missing === 0 ? ("default" as const) : ("warning" as const),
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {stats.map((s) => (
        <div
          key={s.label}
          className={cn(
            "relative overflow-hidden rounded-2xl bg-card p-5 ring-1 ring-foreground/10 transition-shadow",
            s.tone === "warning" && "ring-amber-300/60 dark:ring-amber-500/30",
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {s.label}
              </p>
              <p className="mt-1.5 text-3xl font-bold leading-none tracking-tight tabular-nums">
                {s.value}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">{s.hint}</p>
            </div>
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl",
                s.tone === "brand" && "bg-brand/15 text-brand",
                s.tone === "warning" &&
                  "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
                s.tone === "default" && "bg-secondary text-foreground",
              )}
            >
              <s.icon className="size-5" aria-hidden />
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}