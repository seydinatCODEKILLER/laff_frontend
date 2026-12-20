import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Espace administrateur" };

export default function AdminHomePage() {
  return (
    <PageHeader
      title="Espace administrateur"
      description="Cette page sera complétée avec vos boutiques et vos livraisons."
    />
  );
}