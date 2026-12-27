import { ArrowLeft, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { PartnerSummary } from "@/features/verification/components/partner-summary";
import { ReviewHistory } from "@/features/verification/components/review-history";
import { ReviewWorkspace } from "@/features/verification/components/review-workspace";
import { partnerFromSegment, verificationPaths } from "@/features/verification/labels";
import { getPendingPartners, getVerificationDetails } from "@/features/verification/server";

export const metadata: Metadata = { title: "Dossier à valider" };

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ type: string; id: string }>;
}) {
  const { type: segment, id } = await params;
  const type = partnerFromSegment(segment);
  const [pending, details] = await Promise.all([
    getPendingPartners(),
    getVerificationDetails(type, id),
  ]);
  const partner = pending.find((item) => item.type === type && item.id === id);

  if (!partner) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="Dossier déjà traité"
        description="Ce dossier n'est plus en attente de validation."
        action={
          <Link href={verificationPaths.queue()} className={buttonVariants({ variant: "brand" })}>
            Retour aux validations
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-28">
      <Link
        href={verificationPaths.queue()}
        className="-ml-1.5 inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Validations
      </Link>

      <PartnerSummary partner={partner} />

      {details.reviews.length > 0 && (
        <section className="rounded-2xl border border-amber-200/60 bg-amber-50/50 p-6 dark:border-amber-500/20 dark:bg-amber-500/5">
          <h2 className="font-heading text-lg font-bold tracking-tight">Dossier déjà examiné</h2>
          <div className="mt-5">
            <ReviewHistory reviews={details.reviews} />
          </div>
        </section>
      )}

      <section>
        <div className="mb-5">
          <h2 className="font-heading text-2xl font-bold tracking-tight">Documents à examiner</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Chaque lien est généré à l&apos;ouverture et expire au bout de 5 minutes.
          </p>
        </div>
        <ReviewWorkspace
          targetType={type}
          targetId={id}
          name={partner.name}
          documents={details.documents}
        />
      </section>
    </div>
  );
}
