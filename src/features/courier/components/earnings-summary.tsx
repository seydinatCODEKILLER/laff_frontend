"use client";

import { motion, MotionConfig } from "framer-motion";
import Link from "next/link";
import { AnimatedNumber } from "@/components/shared/motion";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";
import { formatPrice } from "../labels";
import { PERIODS, type PeriodKey } from "../periods";
import type { Earnings } from "../types";

export function PeriodTabs({ active }: { active: PeriodKey }) {
  return (
    <MotionConfig reducedMotion="user">
      <nav aria-label="Période" className="flex gap-1 overflow-x-auto rounded-full bg-muted p-1">
        {PERIODS.map(({ value, label }) => (
          <Link
            key={value}
            href={`${ROUTES.courier}/earnings?period=${value}`}
            scroll={false}
            aria-current={value === active ? "page" : undefined}
            className={cn(
              "relative flex min-h-10 flex-1 shrink-0 items-center justify-center rounded-full px-4 text-sm font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
              value === active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {value === active && (
              <motion.span
                layoutId="period-pill"
                className="absolute inset-0 rounded-full bg-card shadow-sm"
                transition={{ type: "spring", stiffness: 400, damping: 34 }}
              />
            )}
            <span className="relative">{label}</span>
          </Link>
        ))}
      </nav>
    </MotionConfig>
  );
}

/** Bande de plan de quartier avec itinéraire */
function RouteBand() {
  return (
    <svg
      viewBox="0 0 800 90"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="h-20 w-full"
    >
      <g stroke="currentColor" strokeOpacity="0.07" fill="none">
        <path d="M0 20H800M0 70H800" strokeWidth="9" />
        <path d="M130 0V90M300 0V90M490 0V90M670 0V90" strokeWidth="6" />
      </g>
      <path
        d="M-10 66 C90 66 140 28 240 34 S 380 72 480 58 S 650 18 810 34"
        fill="none"
        stroke="var(--brand)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="1 11"
      />
      <g fill="var(--sidebar)" stroke="var(--brand)" strokeWidth="3.5">
        <circle cx="240" cy="34" r="6" />
        <circle cx="480" cy="58" r="6" />
      </g>
    </svg>
  );
}

export function EarningsSummary({ earnings }: { earnings: Earnings }) {
  const count = earnings.deliveredCount;
  const details = [
    { label: "Montant des livraisons", value: earnings.cashCollected },
    { label: "Commission LAFF", value: earnings.commissionDue },
  ];

  return (
    <section className="overflow-hidden rounded-3xl bg-sidebar text-sidebar-foreground">
      <div className="px-6 pt-7">
        <p className="text-sm text-sidebar-foreground/70">Votre part</p>
        <p className="mt-1 font-heading text-5xl font-extrabold tabular-nums">
          <AnimatedNumber value={earnings.earnings} format={formatPrice} />
        </p>
        <p className="mt-2 text-sm text-sidebar-foreground/70">
          {count === 0
            ? "Aucune livraison terminée sur cette période."
            : `${count} ${count > 1 ? "livraisons terminées" : "livraison terminée"}`}
        </p>
      </div>

      <RouteBand />

      <dl className="grid grid-cols-2 divide-x divide-sidebar-foreground/10 border-t border-sidebar-foreground/10">
        {details.map((detail) => (
          <div key={detail.label} className="px-6 py-4">
            <dt className="text-xs text-sidebar-foreground/70">{detail.label}</dt>
            <dd className="mt-1 font-heading text-lg font-bold tabular-nums">
              <AnimatedNumber value={detail.value} format={formatPrice} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
