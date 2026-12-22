import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { VerificationBadge } from "@/components/shared/verification-badge";
import { ROUTES } from "@/config/routes";
import { ShopNav, ShopStatusNotice, getShop } from "@/features/shops";

export default async function ShopLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ shopId: string }>;
}) {
  const { shopId } = await params;
  const shop = await getShop(shopId);

  return (
    <>
      <Link
        href={`${ROUTES.merchant}/shops`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Mes boutiques
      </Link>
      <PageHeader title={shop.name} actions={<VerificationBadge status={shop.status} />} />
      <ShopStatusNotice status={shop.status} />
      <ShopNav shopId={shopId} />
      {children}
    </>
  );
}
