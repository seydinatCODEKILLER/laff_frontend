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
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title="Invitations"
        description="Une société de livraison peut vous inviter dans son équipe. Ses propositions de mission passent alors par elle."
      />

      <div className="grid items-start gap-6 lg:grid-cols-[20rem_1fr]">
        <aside className="lg:sticky lg:top-6">
          {company ? (
            <CompanyCard company={company} />
          ) : (
            <div className="rounded-3xl bg-sidebar p-6 text-sidebar-foreground">
              <p className="text-sm text-sidebar-foreground/60">Votre statut</p>
              <p className="mt-1 font-heading text-2xl font-bold">Indépendant</p>
              <p className="mt-2 text-sm text-sidebar-foreground/70">
                Vous pouvez rejoindre une société à la fois.
              </p>
            </div>
          )}
        </aside>

        <section aria-labelledby="invitations-title" className="space-y-3">
          <h2 id="invitations-title" className="font-heading text-lg font-bold">
            Invitations reçues{" "}
            <span className="text-muted-foreground tabular-nums">({invitations.length})</span>
          </h2>
          {invitations.length === 0 ? (
            <div className="rounded-3xl border border-dashed p-6">
              <EmptyState
                icon={Mail}
                title="Aucune invitation"
                description="Les invitations des sociétés de livraison apparaissent ici."
              />
            </div>
          ) : (
            <ul className="space-y-3">
              {invitations.map((invitation) => (
                <li key={invitation.company.id}>
                  <InvitationCard invitation={invitation} canJoin={!company} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}