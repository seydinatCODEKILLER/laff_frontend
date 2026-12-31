import { ChartColumn } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { CompanyStatsView } from "@/features/company/components/company-stats";
import { getCompanyStats } from "@/features/company/server";

export const metadata: Metadata = { title: "Statistiques" };

export default async function CompanyStatsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const stats = await getCompanyStats(companyId);

  if (stats.deliveries.total === 0 && stats.couriers.length === 0) {
    return (
      <div className="rounded-3xl bg-card p-6 shadow-sm shadow-foreground/5">
        <EmptyState
          icon={ChartColumn}
          title="Rien à afficher pour l'instant"
          description="Dès que votre équipe accepte des missions, suivez ici vos livraisons, votre taux de réussite et les gains de vos livreurs."
        />
      </div>
    );
  }

  return <CompanyStatsView stats={stats} />;
}
