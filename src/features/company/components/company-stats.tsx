import { TriangleAlert, Users } from "lucide-react";
import { formatAmount, formatDuration, formatPercent } from "@/features/admin/format";
import { EmptyState } from "@/components/shared/empty-state";
import { VEHICLE_LABELS } from "@/features/verification/labels";
import { cn } from "@/lib/utils";
import type { CompanyStats, CourierStats } from "../types";

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-heading text-2xl font-bold font-stretch-94%">{value}</dd>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Pastille d'état du livreur : en ligne, hors ligne ou non validé. */
function AvailabilityPill({ courier }: { courier: CourierStats }) {
  if (courier.status !== "APPROVED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-600">
        Non validé
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        courier.isAvailable ? "bg-success/10 text-success" : "bg-muted text-muted-foreground",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          courier.isAvailable ? "bg-success" : "bg-muted-foreground/40",
        )}
      />
      {courier.isAvailable ? "En ligne" : "Hors ligne"}
    </span>
  );
}

function CourierRow({ courier }: { courier: CourierStats }) {
  return (
    <article className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
      <div className="min-w-0 flex-1">
        <p className="truncate leading-snug font-medium">{courier.name}</p>
        <p className="text-xs text-muted-foreground">{VEHICLE_LABELS[courier.vehicleType]}</p>
      </div>
      <AvailabilityPill courier={courier} />
      <dl className="grid shrink-0 grid-cols-4 gap-x-4 text-center sm:gap-x-6">
        <div>
          <dt className="text-xs text-muted-foreground">En cours</dt>
          <dd className="font-heading font-bold tabular-nums">{courier.activeMissions}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Livrées</dt>
          <dd className="font-heading font-bold tabular-nums">{courier.delivered}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Incidents</dt>
          <dd className="flex items-center justify-center gap-1 font-heading font-bold tabular-nums">
            {courier.incidents}
            {courier.incidents > 0 && (
              <TriangleAlert
                className="size-3.5 text-destructive"
                aria-label="Incidents signalés"
              />
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Gains</dt>
          <dd className="font-heading font-bold tabular-nums">{formatAmount(courier.earnings)}</dd>
        </div>
      </dl>
    </article>
  );
}

export function CompanyStatsView({ stats }: { stats: CompanyStats }) {
  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <Stat
          label="Livraisons confiées"
          value={String(stats.deliveries.total)}
          hint={`${stats.deliveries.active} en cours maintenant`}
        />
        <Stat
          label="Livraisons réussies"
          value={formatPercent(stats.deliveries.successRate)}
          hint="Parmi les livraisons terminées"
        />
        <Stat
          label="Annulations"
          value={formatPercent(stats.deliveries.cancellationRate)}
          hint="Parmi toutes les livraisons"
        />
        <Stat
          label="Durée moyenne"
          value={formatDuration(stats.deliveries.averageDeliveryMinutes)}
          hint="De la collecte à la remise"
        />
        <Stat
          label="Gains de l'équipe"
          value={formatAmount(stats.earnings.total)}
          hint="Cumulés sur les livraisons remises"
        />
        <Stat
          label="Équipe en ligne"
          value={`${stats.team.available} / ${stats.team.approved}`}
          hint={`${stats.team.size} membre${stats.team.size > 1 ? "s" : ""} au total`}
        />
      </dl>

      <section className="space-y-3">
        <h2 className="font-heading text-lg font-bold">Performance de l&rsquo;équipe</h2>
        {stats.couriers.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-6">
            <EmptyState
              icon={Users}
              title="Aucun membre pour l'instant"
              description="Invitez des livreurs depuis l&rsquo;onglet Équipe : leurs livraisons et gains apparaîtront ici."
            />
          </div>
        ) : (
          <ul className="divide-y divide-foreground/5 rounded-2xl bg-card px-4 shadow-sm shadow-foreground/5 sm:px-5">
            {stats.couriers.map((courier) => (
              <li key={courier.id}>
                <CourierRow courier={courier} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
