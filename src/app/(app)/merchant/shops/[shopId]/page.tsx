import type { Metadata } from "next";
import { ShopForm, ShopLogoUploader, getShop } from "@/features/shops";
import { ShopPanel } from "@/features/shops/components/shop-panel";
import { requireSession } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Boutique" };

export default async function ShopPage({ params }: { params: Promise<{ shopId: string }> }) {
  const { shopId } = await params;
  const [shop, user] = await Promise.all([getShop(shopId), requireSession()]);
  const isOwner = shop.ownerId === user.id;

  return (
    <div className="space-y-6">
      <ShopPanel
        title="Logo"
        description="Il apparaît sur votre carte de boutique et dans vos livraisons."
      >
        <ShopLogoUploader shop={shop} canEdit={isOwner} />
      </ShopPanel>

      <ShopPanel
        title="Coordonnées"
        description="Ces informations sont vérifiées par LAFF avant la validation de la boutique."
      >
        <ShopForm shop={shop} readOnly={!isOwner} />
      </ShopPanel>
    </div>
  );
}