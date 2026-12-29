import { Truck } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { MissionsList } from "@/features/courier/components/missions-list";
import { getMissions } from "@/features/courier/server";
import type { Mission } from "@/features/courier/types";

export const metadata: Metadata = { title: "Missions" };

const STATUS_ORDER: Record<Mission["status"], number> = {
  INCIDENT: 0,
  IN_TRANSIT: 1,
  PICKED_UP: 2,
  ASSIGNED: 3,
};

export default async function MissionsPage() {
  const missions = await getMissions();
  const sorted = [...missions].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader
        title="Missions en cours"
        description={
          sorted.length === 0
            ? "Collectez, livrez et confirmez chaque étape ici."
            : `${sorted.length} mission${sorted.length > 1 ? "s" : ""} à traiter.`
        }
      />
      {sorted.length === 0 ? (
        <div className="rounded-3xl bg-card p-6 shadow-sm shadow-foreground/5">
          <EmptyState
            icon={Truck}
            title="Aucune mission en cours"
            description="Les propositions que vous acceptez apparaissent ici."
          />
        </div>
      ) : (
        <MissionsList missions={sorted} />
      )}
    </div>
  );
}