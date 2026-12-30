import { GrowBar } from "@/components/shared/motion";
import type { DeliveryStatus } from "@/features/deliveries/types";
import { cn } from "@/lib/utils";
import type { StatusCounts } from "../types";

interface DashboardStatusProps {
  byStatus: StatusCounts;
  /** Total exact, pour l'explicitation « au total ». */
  total: number;
  /** Vrai quand les compteurs couvrent seulement les 300 dernières livraisons. */
  partial: boolean;
}

const ROWS: { key: DeliveryStatus[]; label: string; bar: string }[] = [
  { key: ["NEW", "PENDING_CONFIRMATION"], label: "À confirmer", bar: "bg-muted-foreground/40" },
  { key: ["CONFIRMED"], label: "En attente de livreur", bar: "bg-brand" },
  { key: ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"], label: "En route", bar: "bg-sky-500" },
  { key: ["INCIDENT"], label: "Incidents", bar: "bg-destructive" },
  { key: ["DELIVERED"], label: "Livrées", bar: "bg-success" },
  { key: ["CANCELLED"], label: "Annulées", bar: "bg-muted-foreground/60" },
];

/** Où en sont les livraisons du marchand, par grand état du parcours. */
export function DashboardStatus({ byStatus, total, partial }: DashboardStatusProps) {
  const rows = ROWS.map((row) => ({
    ...row,
    count: row.key.reduce((sum, key) => sum + byStatus[key], 0),
  }));
  const counted = rows.reduce((sum, row) => sum + row.count, 0);
  const max = Math.max(1, ...rows.map((row) => row.count));

  return (
    <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-heading text-lg font-bold font-stretch-94%">Livraisons par état</h2>
        <p className="text-sm text-muted-foreground">
          {partial
            ? `sur les ${counted.toLocaleString("fr-FR")} plus récentes`
            : `${total.toLocaleString("fr-FR")} au total`}
        </p>
      </div>
      <ul className="mt-5 space-y-3">
        {rows.map((row, index) => (
          <li
            key={row.label}
            className="grid grid-cols-[10.5rem_1fr_3rem] items-center gap-3 text-sm max-sm:grid-cols-[7rem_1fr_3rem] max-sm:gap-2"
          >
            <span>{row.label}</span>
            <span className="h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden>
              <GrowBar
                axis="x"
                delay={index * 0.05}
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