"use client";

import { Bar, BarChart, CartesianGrid, Cell, XAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { formatPrice } from "../labels";

const config = { earning: { label: "Votre part", color: "var(--brand)" } };

export function EarningsChart({
  data,
  partial,
}: {
  data: { day: string; earning: number }[];
  partial: boolean;
}) {
  const total = data.reduce((sum, point) => sum + point.earning, 0);
  const best = Math.max(0, ...data.map((point) => point.earning));
  const bestDay = best > 0 ? data.find((point) => point.earning === best)?.day : undefined;

  return (
    <section className="rounded-3xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-sm text-muted-foreground">7 derniers jours</h2>
          <p className="font-heading text-2xl font-bold tabular-nums">{formatPrice(total)}</p>
        </div>
        {bestDay && (
          <p className="rounded-full bg-brand/15 px-3 py-1.5 text-xs font-medium">
            Meilleur jour : {bestDay}, {formatPrice(best)}
          </p>
        )}
      </div>
      <ChartContainer config={config} className="mt-4 h-52 w-full">
        <BarChart accessibilityLayer data={data} margin={{ left: 0, right: 0 }}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" />
          <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
          <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
          <Bar dataKey="earning" radius={[10, 10, 3, 3]} maxBarSize={32}>
            {data.map((point) => (
              <Cell
                key={point.day}
                fill="var(--color-earning)"
                fillOpacity={point.earning === best ? 1 : 0.4}
              />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
      {partial && (
        <p className="mt-2 text-xs text-muted-foreground">
          Aperçu partiel : seules les livraisons les plus récentes sont comptées.
        </p>
      )}
    </section>
  );
}
