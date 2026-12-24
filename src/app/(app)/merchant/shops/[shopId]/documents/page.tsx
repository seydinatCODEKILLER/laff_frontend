import type { Metadata } from "next";
import { getShop } from "@/features/shops";
import { ShopPanel } from "@/features/shops/components/shop-panel";
import { DocumentsPanel } from "@/features/verification";
import { getLatestReview, getVerificationDocuments } from "@/features/verification/server";
import { requireSession } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Documents de la boutique" };

export default async function ShopDocumentsPage({
  params,
}: {
  params: Promise<{ shopId: string }>;
}) {
  const { shopId } = await params;
  const [shop, user] = await Promise.all([getShop(shopId), requireSession()]);
  const isOwner = shop.ownerId === user.id;
  const blocked = shop.status === "REJECTED" || shop.status === "SUSPENDED";
  const [documents, review] = await Promise.all([
    isOwner ? getVerificationDocuments("SHOP", shopId) : [],
    isOwner && blocked ? getLatestReview("SHOP", shopId) : null,
  ]);

  return (
    <ShopPanel
      title="Documents de vérification"
      description="LAFF s'en sert pour valider votre boutique avant vos premières livraisons."
    >
      <DocumentsPanel
        targetType="SHOP"
        targetId={shopId}
        status={shop.status}
        documents={documents}
        review={review}
        canEdit={isOwner}
      />
    </ShopPanel>
  );
}
