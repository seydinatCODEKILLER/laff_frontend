import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Espace commerçant" };

export default function MerchantHomePage() {
  return (
    <PageHeader
      title="Espace commerçant"
      description="Cette page sera complétée avec vos boutiques et vos livraisons."
    />
  );
}