import Link from "next/link";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";
import { formatPrice } from "../labels";
import { PERIODS, type PeriodKey } from "../periods";
import type { Earnings } from "../types";

export function PeriodTabs({ active }: { active: PeriodKey }) {
  return (
    <nav aria-label="Période" className="flex gap-1 overflow-x-auto rounded-full bg-muted p-1">
      {PERIODS.map(({ value, label }) => (
        <Link
          key={value}
          href={`${ROUTES.courier}/earnings?period=${value}`}
          aria-current={value === active ? "page" : undefined}
          className={cn(
            "flex min-h-10 flex-1 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-4 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
            value === active
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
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
    <div className="space-y-5">
      <section className="rounded-[2rem] bg-sidebar px-6 py-10 text-center text-sidebar-foreground">
        <p className="text-sm text-sidebar-foreground/70">Votre part</p>
        <p className="mt-2 font-heading text-5xl font-bold tabular-nums">
          {formatPrice(earnings.earnings)}
        </p>
        <p className="mt-5 inline-block rounded-full bg-sidebar-foreground/10 px-3 py-1.5 text-xs">
          {count === 0
            ? "Aucune livraison terminée sur cette période."
            : `${count} ${count > 1 ? "livraisons terminées" : "livraison terminée"}`}
        </p>
      </section>

      <dl className="divide-y divide-foreground/5 rounded-3xl bg-card px-5 shadow-sm shadow-foreground/5">
        <div className="flex items-center justify-between gap-4 py-4">
          <dt className="text-sm text-muted-foreground">Montant des livraisons</dt>
          <dd className="font-heading text-lg font-bold tabular-nums">
            {formatPrice(earnings.cashCollected)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-4">
          <dt className="text-sm text-muted-foreground">Commission LAFF</dt>
          <dd className="font-heading text-lg font-bold tabular-nums">
            {formatPrice(earnings.commissionDue)}
          </dd>
        </div>
      </dl>
    </div>
  );
}