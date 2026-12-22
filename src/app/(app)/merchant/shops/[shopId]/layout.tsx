import { ROUTES } from "@/config/routes";
import { ShopHeader, ShopNav, ShopReadiness, getShop } from "@/features/shops";

export default async function ShopLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ shopId: string }>;
}) {
  const { shopId } = await params;
  const shop = await getShop(shopId);
  const base = `${ROUTES.merchant}/shops/${shopId}`;

  const pickupPointCount =
    "pickupPointCount" in shop && typeof shop.pickupPointCount === "number"
      ? shop.pickupPointCount
      : undefined;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <ShopHeader shop={shop} />
      <ShopNav shopId={shopId} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="order-2 min-w-0 lg:order-1">{children}</div>
        <ShopReadiness
          className="order-1 lg:sticky lg:top-8 lg:order-2"
          status={shop.status}
          pickupPointCount={pickupPointCount}
          links={{ pickupPoint: `${base}/pickup-points` }}
        />
      </div>
    </div>
  );
}