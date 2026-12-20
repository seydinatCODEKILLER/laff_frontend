import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Espace entreprise" };

export default function CompanyHomePage() {
  return (
    <PageHeader
      title="Espace entreprise"
      description="Cette page sera complétée avec vos boutiques et vos livraisons."
    />
  );
}