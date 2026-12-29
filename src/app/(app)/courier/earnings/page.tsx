import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { EarningsSummary, PeriodTabs } from "@/features/courier/components/earnings-summary";
import { parsePeriod, periodRange } from "@/features/courier/periods";
import { getCourier, getEarnings } from "@/features/courier/server";

export const metadata: Metadata = { title: "Revenus" };

export default async function EarningsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const period = parsePeriod((await searchParams).period);
  const [courier, earnings] = await Promise.all([
    getCourier(),
    getEarnings(periodRange(period)),
  ]);

  return (
    <>
      <PageHeader title="Revenus" description="Ce que vos livraisons terminées vous rapportent." />
      <PeriodTabs active={period} />
      {courier?.company && (
        <p className="mb-4 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
          Vous travaillez pour {courier.company.name} : vos gains sont versés à la société, donc
          votre part reste à 0 ici.
        </p>
      )}
      <EarningsSummary earnings={earnings} />
    </>
  );
}