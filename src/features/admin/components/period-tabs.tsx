import Link from "next/link";
import { cn } from "@/lib/utils";
import { adminHomeHref } from "../links";
import { STATS_PERIODS, type StatsPeriod } from "../periods";

export function PeriodTabs({ active }: { active: StatsPeriod }) {
  return (
    <nav aria-label="Période" className="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
      {STATS_PERIODS.map(({ value, label }) => (
        <Link
          key={value}
          href={adminHomeHref(value)}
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