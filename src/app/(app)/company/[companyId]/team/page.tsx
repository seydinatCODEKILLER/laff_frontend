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
  const online = couriers.filter(
    (courier) => courier.status === "APPROVED" && courier.isAvailable,
  ).length;

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_18rem]">
      <aside className="lg:sticky lg:top-6 lg:order-last">
        <InviteForm companyId={companyId} />
      </aside>

      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-heading text-lg font-bold">Mon équipe ({couriers.length})</h2>
          <p className="text-sm text-muted-foreground">{online} en ligne</p>
        </div>
        {couriers.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-6">
            <EmptyState
              icon={Users}
              title="Votre équipe est vide"
              description="Un livreur apparaît ici dès qu'il accepte votre invitation."
            />
          </div>
        ) : (
          <TeamList companyId={companyId} couriers={couriers} />
        )}
      </section>
    </div>
  );
}