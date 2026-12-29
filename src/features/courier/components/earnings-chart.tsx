"use client";

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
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

  return (
    <section className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5 sm:p-6">
      <h2 className="text-sm text-muted-foreground">7 derniers jours</h2>
      <p className="font-heading text-2xl font-bold tabular-nums">{formatPrice(total)}</p>
      <ChartContainer config={config} className="mt-4 h-48 w-full">
        <BarChart accessibilityLayer data={data} margin={{ left: 0, right: 0 }}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" />
          <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
          <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
          <Bar dataKey="earning" fill="var(--color-earning)" radius={8} maxBarSize={32} />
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
