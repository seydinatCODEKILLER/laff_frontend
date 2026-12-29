import Link from "next/link";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";
import { formatPrice } from "../labels";
import { PERIODS, type PeriodKey } from "../periods";
import type { Earnings } from "../types";

export function PeriodTabs({ active }: { active: PeriodKey }) {
  return (
    <nav aria-label="Période" className="mb-5 flex gap-2 overflow-x-auto">
      {PERIODS.map(({ value, label }) => (
        <Link
          key={value}
          href={`${ROUTES.courier}/earnings?period=${value}`}
          aria-current={value === active ? "page" : undefined}
          className={cn(
            "shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
            value === active
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:text-foreground",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function EarningsSummary({ earnings }: { earnings: Earnings }) {
  const count = earnings.deliveredCount;
  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-sidebar p-6 text-sidebar-foreground sm:p-8">
        <p className="text-sm text-sidebar-foreground/70">Votre part</p>
        <p className="mt-1 font-heading text-4xl font-bold font-stretch-94% sm:text-5xl">
          {formatPrice(earnings.earnings)}
        </p>
        <p className="mt-3 text-sm text-sidebar-foreground/70">
          {count === 0
            ? "Aucune livraison terminée sur cette période."
            : `${count} ${count > 1 ? "livraisons terminées" : "livraison terminée"}`}
        </p>
      </section>

      <dl className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <dt className="text-sm text-muted-foreground">Montant des livraisons</dt>
          <dd className="mt-1 font-heading text-xl font-bold">
            {formatPrice(earnings.cashCollected)}
          </dd>
        </div>
        <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <dt className="text-sm text-muted-foreground">Commission LAFF</dt>
          <dd className="mt-1 font-heading text-xl font-bold">
            {formatPrice(earnings.commissionDue)}
          </dd>
        </div>
      </dl>
    </div>
  );
}