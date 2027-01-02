import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { ActivityChart } from "@/features/admin/components/activity-chart";
import { PeriodTabs } from "@/features/admin/components/period-tabs";
import { StatsGrid } from "@/features/admin/components/stats-grid";
import { StatusBreakdown } from "@/features/admin/components/status-breakdown";
import { WorkQueue } from "@/features/admin/components/work-queue";
import { parseStatsPeriod, statsRange } from "@/features/admin/periods";
import { getStats } from "@/features/admin/server";
import { getPendingPartners } from "@/features/verification/server";

export const metadata: Metadata = { title: "Vue d'ensemble" };

export default async function AdminHomePage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const period = parseStatsPeriod((await searchParams).period);
  const { from, to } = statsRange(period);
  const [stats, pending] = await Promise.all([getStats(from, to), getPendingPartners()]);

  return (
    <>
      <PageHeader
        title="Vue d'ensemble"
        description="Ce qui demande votre attention, puis l'activité de la plateforme."
      />
      <div className="space-y-6">
        <WorkQueue
          pendingValidations={pending.length}
          toAssign={stats.pending.toAssign}
          incidents={stats.pending.incidents}
        />
        <div className="flex justify-end">
          <PeriodTabs active={period} />
        </div>
        <ActivityChart daily={stats.daily} />
        <StatsGrid stats={stats} />
        <StatusBreakdown stats={stats} />
      </div>
    </>
  );
}
