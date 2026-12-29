import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { getCourier } from "@/features/courier/server";
import { DocumentsPanel } from "@/features/verification/components/documents-panel";
import { getLatestReview, getVerificationDocuments } from "@/features/verification/server";

export const metadata: Metadata = { title: "Mes documents" };

export default async function CourierDocumentsPage() {
  const courier = (await getCourier())!;
  const blocked = courier.status === "REJECTED" || courier.status === "SUSPENDED";
  const [documents, review] = await Promise.all([
    getVerificationDocuments("COURIER", courier.id),
    blocked ? getLatestReview("COURIER", courier.id) : null,
  ]);

  return (
    <>
      <PageHeader
        title="Mes documents"
        description="LAFF valide votre profil à partir de ces pièces."
      />
      <div className="max-w-2xl rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
        <DocumentsPanel
          targetType="COURIER"
          targetId={courier.id}
          status={courier.status}
          documents={documents}
          review={review}
          canEdit
        />
      </div>
    </>
  );
}
