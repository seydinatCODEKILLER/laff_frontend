import { Mail } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { CompanyCard } from "@/features/courier/components/company-card";
import { InvitationCard } from "@/features/courier/components/invitation-card";
import { getCourier, getInvitations } from "@/features/courier/server";

export const metadata: Metadata = { title: "Invitations" };

export default async function InvitationsPage() {
  const [courier, invitations] = await Promise.all([getCourier(), getInvitations()]);
  const company = courier?.company ?? null;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader
        title="Invitations"
        description="Une société de livraison peut vous inviter dans son équipe. Ses propositions de mission passent alors par elle."
      />

      {company && <CompanyCard company={company} />}

      {invitations.length === 0 ? (
        <div className="rounded-3xl bg-card p-6 shadow-sm shadow-foreground/5">
          <EmptyState
            icon={Mail}
            title="Aucune invitation"
            description="Les invitations des sociétés de livraison apparaissent ici."
          />
        </div>
      ) : (
        <ul className="space-y-4">
          {invitations.map((invitation) => (
            <li key={invitation.company.id}>
              <InvitationCard invitation={invitation} canJoin={!company} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}