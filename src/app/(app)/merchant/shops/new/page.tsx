import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { ROUTES } from "@/config/routes";
import { ShopForm } from "@/features/shops";

export const metadata: Metadata = { title: "Nouvelle boutique" };

export default function NewShopPage() {
  return (
    <>
      <Link
        href={`${ROUTES.merchant}/shops`}
        className="mb-4 -ml-1 inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Mes boutiques
      </Link>
      <PageHeader
        title="Nouvelle boutique"
        description="Deux informations suffisent pour créer votre boutique."
      />
      <div className="max-w-2xl">
        <ShopForm />
      </div>
    </>
  );
}
