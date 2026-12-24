import { ROUTES } from "@/config/routes";
import { ShopHeader, ShopNav, ShopReadiness, getPickupPoints, getShop } from "@/features/shops";
import { getLatestReview, getVerificationDocuments } from "@/features/verification/server";
import { requireSession } from "@/lib/auth/guards";

export default async function ShopLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ shopId: string }>;
}) {
  const { shopId } = await params;
  const [shop, points, user] = await Promise.all([
    getShop(shopId),
    getPickupPoints(shopId),
    requireSession(),
  ]);
  const base = `${ROUTES.merchant}/shops/${shopId}`;

  const isOwner = shop.ownerId === user.id;
  const blocked = shop.status === "REJECTED" || shop.status === "SUSPENDED";
  const [documents, review] = await Promise.all([
    isOwner ? getVerificationDocuments("SHOP", shopId) : undefined,
    isOwner && blocked ? getLatestReview("SHOP", shopId) : null,
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <ShopHeader shop={shop} />
      <ShopNav shopId={shopId} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="order-2 min-w-0 lg:order-1">{children}</div>
        <ShopReadiness
          className="order-1 lg:sticky lg:top-8 lg:order-2"
          status={shop.status}
          pickupPointCount={points.length}
          documentCount={documents?.length}
          reviewReason={review?.reason}
          links={{
            pickupPoint: `${base}/pickup-points`,
            documents: `${base}/documents`,
            validation: `${base}/documents`,
          }}
        />
      </div>
    </div>
  );
}