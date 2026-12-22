import type { Metadata } from "next";
import { ShopForm, ShopLogoUploader, getShop } from "@/features/shops";
import { requireSession } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Boutique" };

export default async function ShopPage({ params }: { params: Promise<{ shopId: string }> }) {
  const { shopId } = await params;
  const [shop, user] = await Promise.all([getShop(shopId), requireSession()]);
  const isOwner = shop.ownerId === user.id;

  return (
    <div className="grid max-w-2xl gap-6">
      <ShopLogoUploader shop={shop} canEdit={isOwner} />
      <ShopForm shop={shop} readOnly={!isOwner} />
    </div>
  );
}
