import { Truck } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { MissionCard } from "@/features/courier/components/mission-card";
import { getMissions } from "@/features/courier/server";

export const metadata: Metadata = { title: "Missions" };

export default async function MissionsPage() {
  const missions = await getMissions();

  return (
    <>
      <PageHeader
        title="Missions en cours"
        description="Collectez, livrez, et confirmez chaque étape ici."
      />
      {missions.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="Aucune mission en cours"
          description="Les propositions que vous acceptez apparaissent ici."
        />
      ) : (
        <ul className="space-y-4">
          {missions.map((mission) => (
            <li key={mission.id}>
              <MissionCard mission={mission} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
