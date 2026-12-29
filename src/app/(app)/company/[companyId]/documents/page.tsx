import type { Metadata } from "next";
import { getCompany } from "@/features/company/server";
import { DocumentsPanel } from "@/features/verification/components/documents-panel";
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

  return (
    <div className="max-w-2xl rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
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