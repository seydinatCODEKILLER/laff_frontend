import { Users } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { InviteForm } from "@/features/company/components/invite-form";
import { TeamList } from "@/features/company/components/team-list";
import { getTeam } from "@/features/company/server";

export const metadata: Metadata = { title: "Équipe" };

export default async function TeamPage({ params }: { params: Promise<{ companyId: string }> }) {
  const { companyId } = await params;
  const couriers = await getTeam(companyId);

  return (
    <div className="space-y-6">
      <InviteForm companyId={companyId} />
      {couriers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Votre équipe est vide"
          description="Un livreur apparaît ici dès qu'il accepte votre invitation."
        />
      ) : (
        <TeamList companyId={companyId} couriers={couriers} />
      )}
    </div>
  );
}