import { AnimatedNumber } from "@/components/shared/motion";
import { formatAmount, formatDuration, formatPercent } from "../format";
import type { PlatformStats } from "../types";

function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl border border-foreground/10 bg-card p-5 transition-colors hover:border-brand">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-heading text-2xl font-bold tabular-nums">{value}</dd>
      {hint && <dd className="mt-1 text-xs text-muted-foreground">{hint}</dd>}
    </div>
  );
}

export function StatsGrid({ stats }: { stats: PlatformStats }) {
  const scope = stats.range ? "sur la période" : "depuis le début";

  return (
    <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <Stat
        label="Livraisons réussies"
        value={formatPercent(stats.successRate)}
        hint={`Parmi les livraisons terminées ${scope}`}
      />
      <Stat
        label="Annulations"
        value={formatPercent(stats.cancellationRate)}
        hint={`Parmi les livraisons créées ${scope}`}
      />
      <Stat label="Prix moyen" value={formatAmount(stats.averagePrice)} hint="Livraisons livrées" />
      <Stat
        label="Durée moyenne"
        value={formatDuration(stats.averageDeliveryMinutes)}
        hint={`Livraisons créées ${scope} et livrées`}
      />
      <Stat
        label="Livreurs en ligne"
        value={<AnimatedNumber value={stats.availableCouriers} />}
        hint="Validés et disponibles maintenant"
      />
      <Stat
        label="Livraisons groupées"
        value={formatPercent(stats.tours.groupedShare)}
        hint={`${stats.tours.groupedDeliveries} livraisons en tournée ${scope}`}
      />
      <Stat
        label="Tournées"
        value={<AnimatedNumber value={stats.tours.total} />}
        hint={`${stats.tours.completed} terminée${stats.tours.completed > 1 ? "s" : ""} ${scope}`}
      />
      <Stat label="Sociétés validées" value={<AnimatedNumber value={stats.approvedCompanies} />} />
    </dl>
  );
}
