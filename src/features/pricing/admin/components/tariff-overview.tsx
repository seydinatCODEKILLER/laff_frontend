"use client";

import { motion, MotionConfig } from "framer-motion";
import { AnimatedNumber } from "@/components/shared/motion";
import { cn } from "@/lib/utils";
import type { AdminZone, Tariff } from "../types";
import { MapPinned, Tag, TriangleAlert } from "lucide-react";

const pairKey = (a: string, b: string) => [a, b].sort().join(":");

export function TariffOverview({ zones, tariffs }: { zones: AdminZone[]; tariffs: Tariff[] }) {
  const active = zones.filter((z) => z.isActive);
  const total = (active.length * (active.length + 1)) / 2;
  const priced = new Set(tariffs.map((t) => pairKey(t.zoneAId, t.zoneBId)));
  const covered = active.reduce(
    (sum, row, i) =>
      sum + active.slice(i).filter((col) => priced.has(pairKey(row.id, col.id))).length,
    0,
  );
  const missing = total - covered;
  const empty = total === 0;
  const ready = !empty && missing === 0;
  const ratio = empty ? 0 : covered / total;
  const pct = Math.floor(ratio * 100);

  const stats = [
    { label: "Zones actives", value: active.length, icon: MapPinned },
    { label: "Trajets tarifés", value: covered, icon: Tag, hint: `sur ${total}` },
    { label: "Sans tarif", value: missing, icon: TriangleAlert, alert: missing > 0 },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden rounded-3xl bg-sidebar text-sidebar-foreground">
        <svg
          aria-hidden
          viewBox="0 0 800 220"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 size-full"
        >
          <g transform="rotate(-8 400 110)" stroke="currentColor" strokeOpacity="0.06" fill="none">
            <path d="M-80 60H880M-80 170H880" strokeWidth="12" />
            <path d="M120 -80V300M330 -80V300M540 -80V300M700 -80V300" strokeWidth="7" />
          </g>
        </svg>

        <div className="relative flex flex-wrap items-center gap-6 p-6 sm:p-8">
          <div
            role="progressbar"
            aria-label="Couverture tarifaire"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="relative size-28 shrink-0"
          >
            <svg viewBox="0 0 100 100" className="size-full -rotate-90" fill="none" strokeWidth="9">
              <circle cx="50" cy="50" r="43" stroke="currentColor" strokeOpacity="0.12" />
              {covered > 0 && (
                <motion.circle
                  cx="50"
                  cy="50"
                  r="43"
                  stroke={ready ? "var(--success)" : "var(--brand)"}
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: ratio }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              )}
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-heading text-2xl font-extrabold tabular-nums">
              {pct} %
            </span>
          </div>

          <div className="min-w-52 flex-1">
            <h2 className="font-heading text-2xl font-bold">
              {empty
                ? "Configuration à démarrer"
                : ready
                  ? "Configuration prête"
                  : "Configuration incomplète"}
            </h2>
            <p className="mt-1 text-sm text-sidebar-foreground/70">
              {empty
                ? "Ajoutez au moins une zone active pour commencer à tarifer."
                : ready
                  ? "Tous les trajets ont un tarif."
                  : `${missing} trajet${missing > 1 ? "s" : ""} sur ${total} sans tarif.`}
            </p>
          </div>
        </div>

        <dl className="relative grid gap-3 px-6 pb-6 sm:grid-cols-3 sm:px-8 sm:pb-8">
          {stats.map(({ label, value, icon: Icon, hint, alert }) => (
            <div
              key={label}
              className={cn(
                "flex items-center gap-4 rounded-2xl p-4",
                alert
                  ? "bg-brand text-brand-foreground"
                  : "bg-[color-mix(in_oklab,var(--sidebar-foreground)_9%,var(--sidebar))]",
              )}
            >
              <span
                aria-hidden
                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-current/10"
              >
                <Icon className="size-5" />
              </span>
              <div>
                <dt className="text-sm opacity-80">{label}</dt>
                <dd className="font-heading text-3xl leading-tight font-extrabold tabular-nums">
                  <AnimatedNumber value={value} />
                  {hint && <span className="ml-2 text-sm font-medium opacity-70">{hint}</span>}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </section>
    </MotionConfig>
  );
}
