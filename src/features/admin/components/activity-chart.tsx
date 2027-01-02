"use client";

import { useReducedMotion } from "framer-motion";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import type { DailyPoint } from "../types";

const config = {
  created: { label: "Créées", color: "var(--brand)" },
  delivered: { label: "Livrées", color: "var(--success)" },
};

const SERIES = ["created", "delivered"] as const;

const dayFormat = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const formatDate = (date: string) => dayFormat.format(new Date(`${date}T00:00:00Z`));

export function ActivityChart({ daily }: { daily: DailyPoint[] }) {
  const reduceMotion = useReducedMotion();
  if (daily.length === 0) return null;

  const data = daily.map((point) => ({ ...point, day: formatDate(point.date) }));
  const total = (key: (typeof SERIES)[number]) => daily.reduce((sum, p) => sum + p[key], 0);

  return (
    <section className="rounded-3xl border border-foreground/10 bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-heading text-lg font-bold">Activité par jour</h2>
        <div className="flex gap-6">
          {SERIES.map((key) => (
            <p key={key}>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span
                  aria-hidden
                  className="size-2.5 rounded-full"
                  style={{ background: config[key].color }}
                />
                {config[key].label}
              </span>
              <span className="font-heading text-2xl font-bold tabular-nums">{total(key)}</span>
            </p>
          ))}
        </div>
      </div>

      <ChartContainer config={config} className="mt-4 aspect-auto h-64 w-full">
        <AreaChart accessibilityLayer data={data} margin={{ top: 8, right: 12, left: 0 }}>
          <defs>
            {SERIES.map((key) => (
              <linearGradient key={key} id={`fill-${key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={`var(--color-${key})`} stopOpacity={0.35} />
                <stop offset="100%" stopColor={`var(--color-${key})`} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="4 4" />
          <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} minTickGap={24} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} />
          <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
          {SERIES.map((key) => (
            <Area
              key={key}
              dataKey={key}
              type="monotone"
              stroke={`var(--color-${key})`}
              strokeWidth={2.5}
              fill={`url(#fill-${key})`}
              dot={daily.length === 1}
              activeDot={{ r: 5 }}
              isAnimationActive={!reduceMotion}
            />
          ))}
        </AreaChart>
      </ChartContainer>
    </section>
  );
}
