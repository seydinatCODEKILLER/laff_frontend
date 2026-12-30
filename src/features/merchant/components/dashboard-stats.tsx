import { AnimatedNumber } from "@/components/shared/motion";
import { formatPrice } from "@/features/deliveries";
import type { MerchantKpis } from "../types";

interface DashboardStatsProps {
  kpis: MerchantKpis;
}

const percent = new Intl.NumberFormat("fr-FR", { style: "percent", maximumFractionDigits: 0 });
const formatPercent = (ratio: number | null) => (ratio === null ? "—" : percent.format(ratio));

function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-heading text-2xl font-bold font-stretch-94% tabular-nums">
        {value}
      </dd>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Chiffres clés de l'activité du marchand. */
export function DashboardStats({ kpis }: DashboardStatsProps) {
  return (
    <dl className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      <Stat
        label="Livraisons créées"
        value={<AnimatedNumber value={kpis.total} />}
        hint="Toutes boutiques, depuis le début"
      />
      <Stat
        label="En cours"
        value={<AnimatedNumber value={kpis.awaitingCourier + kpis.enRoute} />}
        hint="Confirmées, collectées ou en route"
      />
      <Stat
        label="Livrées"
        value={<AnimatedNumber value={kpis.delivered} />}
        hint={`Taux de réussite : ${formatPercent(kpis.successRate)}`}
      />
      <Stat
        label="Prix moyen"
        value={kpis.averagePrice === null ? "—" : formatPrice(kpis.averagePrice)}
        hint="Livraisons livrées récemment"
      />
    </dl>
  );
}