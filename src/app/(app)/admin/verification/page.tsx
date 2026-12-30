import { PartyPopper, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PendingList } from "@/features/verification/components/pending-list";
import { TypeFilter } from "@/features/verification/components/type-filter";
import { partnerFromSegment } from "@/features/verification/labels";
import { getPendingPartners } from "@/features/verification/server";
import type { PartnerType } from "@/features/verification/types";

export const metadata: Metadata = { title: "Validations" };

export default async function VerificationQueuePage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type: segment } = await searchParams;
  const active: PartnerType | undefined = segment ? partnerFromSegment(segment) : undefined;
  const pending = await getPendingPartners();
  const counts: Record<PartnerType, number> = { SHOP: 0, COURIER: 0, COMPANY: 0 };
  for (const partner of pending) counts[partner.type] += 1;

  const shown = active ? pending.filter((partner) => partner.type === active) : pending;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader
        title="Validations"
        description={
          pending.length === 0
            ? "Tous les dossiers sont traités."
            : `${pending.length} dossier${pending.length > 1 ? "s" : ""} en attente, les plus anciens d'abord.`
        }
      />

      {pending.length > 0 && <TypeFilter active={active} counts={counts} />}

      {shown.length > 0 ? (
        <PendingList partners={shown} />
      ) : (
        <div className="rounded-3xl bg-card p-6 shadow-sm shadow-foreground/5">
          {pending.length === 0 ? (
            <EmptyState
              icon={PartyPopper}
              title="Tout est à jour"
              description="Les nouvelles boutiques, livreurs et sociétés apparaîtront ici dès qu'ils enverront leurs documents."
            />
          ) : (
            <EmptyState
              icon={ShieldCheck}
              title="Aucun dossier de ce type"
              description="Choisissez un autre type, ou revenez à tous les dossiers."
            />
          )}
        </div>
      )}
    </div>
  );
}