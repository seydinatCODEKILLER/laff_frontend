import type { Metadata } from "next";
import { VerificationBadge } from "@/components/shared/verification-badge";
import { getCompany } from "@/features/company/server";
import { DocumentsPanel } from "@/features/verification/components/documents-panel";
import { DOCUMENT_SLOTS } from "@/features/verification/documents";
import { getLatestReview, getVerificationDocuments } from "@/features/verification/server";

export const metadata: Metadata = { title: "Documents" };

export default async function CompanyDocumentsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const company = await getCompany(companyId);
  const blocked = company.status === "REJECTED" || company.status === "SUSPENDED";
  const [documents, review] = await Promise.all([
    getVerificationDocuments("COMPANY", companyId),
    blocked ? getLatestReview("COMPANY", companyId) : null,
  ]);

  const slots = DOCUMENT_SLOTS.COMPANY ?? [];
  const sent = slots.filter((slot) => documents.some((doc) => doc.type === slot.type)).length;

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_18rem]">
      <aside className="rounded-2xl bg-card p-5 shadow-sm shadow-foreground/5 lg:sticky lg:top-6 lg:order-last">
        <h2 className="font-heading text-lg font-bold">Mon dossier</h2>
        <p className="mt-4 text-3xl font-bold tabular-nums">
          {sent}
          <span className="text-lg text-muted-foreground"> sur {slots.length}</span>
        </p>
        <p className="text-sm text-muted-foreground">documents envoyés</p>
        <div aria-hidden className="mt-3 flex gap-1.5">
          {slots.map((slot, index) => (
            <span
              key={slot.type}
              className={`h-2 flex-1 rounded-full ${index < sent ? "bg-success" : "bg-muted"}`}
            />
          ))}
        </div>
        <div className="mt-4">
          <VerificationBadge status={company.status} />
        </div>
      </aside>

      <DocumentsPanel
        targetType="COMPANY"
        targetId={companyId}
        status={company.status}
        documents={documents}
        review={review}
        canEdit
      />
    </div>
  );
}