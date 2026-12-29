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

  if (proposals.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title="Aucune proposition pour le moment"
        description="Quand LAFF vous confie une livraison, elle apparaît ici. Vous avez 30 minutes pour choisir le livreur."
      />
    );
  }
  return (
    <ul className="space-y-4">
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
  );
}