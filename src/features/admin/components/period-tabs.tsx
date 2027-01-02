"use client";

import { motion, MotionConfig } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { adminHomeHref } from "../links";
import { STATS_PERIODS, type StatsPeriod } from "../periods";

export function PeriodTabs({ active }: { active: StatsPeriod }) {
  return (
    <MotionConfig reducedMotion="user">
      <nav
        aria-label="Période"
        className="flex w-fit max-w-full flex-wrap gap-1 rounded-2xl border border-foreground/10 p-1"
      >
        {STATS_PERIODS.map(({ value, label }) => (
          <Link
            key={value}
            href={adminHomeHref(value)}
            scroll={false}
            aria-current={value === active ? "page" : undefined}
            className={cn(
              "relative rounded-xl px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm",
              value === active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {value === active && (
              <motion.span
                layoutId="admin-period"
                className="absolute inset-0 rounded-xl bg-brand/20"
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
              />
            )}
            <span className="relative">{label}</span>
          </Link>
        ))}
      </nav>
    </MotionConfig>
  );
}
