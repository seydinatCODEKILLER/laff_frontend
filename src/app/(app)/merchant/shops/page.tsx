import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { NewShopButton, ShopCard, ShopOnboarding, getShops } from "@/features/shops";

export const metadata: Metadata = { title: "Mes boutiques" };

export default async function ShopsPage() {
  const shops = await getShops();

  if (shops.length === 0) return <ShopOnboarding />;

  const approved = shops.filter((shop) => shop.status === "APPROVED").length;

  return (
    <>
      <PageHeader
        title="Mes boutiques"
        description={`${shops.length} boutique${shops.length > 1 ? "s" : ""}, dont ${approved} validée${approved > 1 ? "s" : ""}.`}
        actions={<NewShopButton />}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shops.map((shop) => (
          <ShopCard key={shop.id} shop={shop} />
        ))}
      </div>
    </>
  );
}