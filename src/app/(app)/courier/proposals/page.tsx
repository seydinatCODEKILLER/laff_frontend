import { Inbox } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { ProposalsList } from "@/features/courier/components/proposals-list";
import { getCourier, getProposals } from "@/features/courier/server";

export const metadata: Metadata = { title: "Propositions" };

export default async function ProposalsPage() {
  const [courier, proposals] = await Promise.all([getCourier(), getProposals()]);
  const offline = courier && !courier.isAvailable;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader
        title="Propositions"
        description="Une proposition reste valable 30 minutes. Sans réponse, elle part vers un autre livreur."
      />
      {proposals.length === 0 ? (
        <div className="rounded-3xl bg-card p-6 shadow-sm shadow-foreground/5">
          <EmptyState
            icon={Inbox}
            title="Aucune proposition pour le moment"
            description={
              offline
                ? "Vous êtes hors ligne. Passez en ligne depuis l'accueil pour en recevoir."
                : "Restez en ligne : les nouvelles livraisons de vos zones arrivent ici."
            }
          />
        </div>
      ) : (
        <ProposalsList proposals={proposals} />
      )}
    </div>
  );
}