import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { ShopForm } from "@/features/shops";

export const metadata: Metadata = { title: "Nouvelle boutique" };

export default function NewShopPage() {
  return (
    <>
      <PageHeader title="Nouvelle boutique" />
      <div className="max-w-2xl">
        <ShopForm />
      </div>
    </>
  );
}
