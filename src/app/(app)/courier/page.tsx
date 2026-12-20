import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Espace livreur" };

export default function CourierHomePage() {
  return (
    <PageHeader
      title="Espace livreur"
      description="Cette page sera complétée avec vos livraisons."
    />
  );
}