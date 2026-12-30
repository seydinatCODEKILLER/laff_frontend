import { cn } from "@/lib/utils";
import type { DeliveryStatusKey, PlatformStats } from "../types";

const ROWS: { key: DeliveryStatusKey[]; label: string; bar: string }[] = [
  { key: ["NEW", "PENDING_CONFIRMATION"], label: "Nouvelles", bar: "bg-muted-foreground/40" },
  { key: ["CONFIRMED"], label: "À attribuer", bar: "bg-brand" },
  { key: ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"], label: "En cours", bar: "bg-sky-500" },
  { key: ["INCIDENT"], label: "Incidents", bar: "bg-destructive" },
  { key: ["DELIVERED"], label: "Livrées", bar: "bg-success" },
  { key: ["CANCELLED"], label: "Annulées", bar: "bg-muted-foreground/60" },
];

export function StatusBreakdown({ stats }: { stats: PlatformStats }) {
  const rows = ROWS.map((row) => ({
    ...row,
    count: row.key.reduce((sum, key) => sum + (stats.byStatus[key] ?? 0), 0),
  }));
  const max = Math.max(1, ...rows.map((row) => row.count));

  return (
    <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-heading text-lg font-bold font-stretch-94%">Livraisons créées, par état</h2>
        <p className="text-sm text-muted-foreground">{stats.totalDeliveries} au total</p>
      </div>
      <ul className="mt-5 space-y-3">
        {rows.map((row) => (
          <li key={row.label} className="grid grid-cols-[7rem_1fr_3rem] items-center gap-3 text-sm">
            <span>{row.label}</span>
            <span className="h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden>
              <span
                className={cn("block h-full rounded-full", row.bar)}
                style={{ width: `${(row.count / max) * 100}%` }}
              />
            </span>
            <span className="text-right font-medium tabular-nums">{row.count}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
