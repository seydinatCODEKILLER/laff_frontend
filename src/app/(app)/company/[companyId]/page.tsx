import { Inbox } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { ROUTES } from "@/config/routes";
import { CompanyProposalCard } from "@/features/company/components/company-proposal-card";
import { getCompanyProposals, getTeam } from "@/features/company/server";

export const metadata: Metadata = { title: "Propositions" };

export default async function CompanyProposalsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const [proposals, team] = await Promise.all([getCompanyProposals(companyId), getTeam(companyId)]);
  const couriers = team.filter((courier) => courier.status === "APPROVED");
  const count = proposals.length;

  if (count === 0) {
    return (
      <div className="rounded-3xl bg-card p-6 shadow-sm shadow-foreground/5">
        <EmptyState
          icon={Inbox}
          title="Aucune proposition pour le moment"
          description="Quand LAFF vous confie une livraison, elle apparaît ici. Vous avez 30 minutes pour choisir le livreur."
        />
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <h2 className="font-heading text-lg font-bold">
        {count} proposition{count > 1 ? "s" : ""} à affecter
      </h2>
      <ul className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
        {proposals.map((proposal) => (
          <li key={proposal.id}>
            <CompanyProposalCard
              companyId={companyId}
              proposal={proposal}
              couriers={couriers}
              teamHref={`${ROUTES.company}/${companyId}/team`}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}