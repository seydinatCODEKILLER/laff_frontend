import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { EarningsSummary, PeriodTabs } from "@/features/courier/components/earnings-summary";
import { EarningsChart } from "@/features/courier/components/earnings-chart";
import { getWeekEarnings } from "@/features/courier/earnings-week";
import { parsePeriod, periodRange } from "@/features/courier/periods";
import { getCourier, getEarnings } from "@/features/courier/server";

export const metadata: Metadata = { title: "Revenus" };

export default async function EarningsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const period = parsePeriod((await searchParams).period);
  const [courier, earnings, week] = await Promise.all([
    getCourier(),
    getEarnings(periodRange(period)),
    getWeekEarnings(),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader title="Revenus" description="Ce que vos livraisons terminées vous rapportent." />
      <PeriodTabs active={period} />
      {courier?.company && (
        <p className="rounded-3xl bg-amber-500/10 p-4 text-sm">
          Vous travaillez pour {courier.company.name} : vos gains sont versés à la société, donc
          votre part reste à 0 ici.
        </p>
      )}
      <EarningsSummary earnings={earnings} />
      {!courier?.company && <EarningsChart {...week} />}
    </div>
  );
}