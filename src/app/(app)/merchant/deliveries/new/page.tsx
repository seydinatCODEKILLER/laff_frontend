import { ArrowLeft, Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { DeliveryForm, ShopSwitcher, deliveryPaths } from "@/features/deliveries";
import { getZones } from "@/features/pricing/server";
import { getPickupPoints, getShops } from "@/features/shops";

export const metadata: Metadata = { title: "Nouvelle livraison" };

export default async function NewDeliveryPage({
  searchParams,
}: {
  searchParams: Promise<{ shop?: string }>;
}) {
  const params = await searchParams;
  const approved = (await getShops()).filter((shop) => shop.status === "APPROVED");

  if (approved.length === 0) {
    return (
      <EmptyState
        icon={Store}
        title="Aucune boutique validée"
        description="Une boutique doit être validée par LAFF avant de créer des livraisons. Vérifiez qu'elle a ses documents et un point de collecte."
        action={
          <Link href={`${ROUTES.merchant}/shops`} className={buttonVariants({ variant: "brand" })}>
            Mes boutiques
          </Link>
        }
      />
    );
  }

  const shop = approved.find((item) => item.id === params.shop) ?? approved[0];
  const [points, zones] = await Promise.all([getPickupPoints(shop.id), getZones()]);

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        href={deliveryPaths.list(shop.id)}
        className="mb-4 -ml-1 inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Livraisons
      </Link>
      <PageHeader
        title="Nouvelle livraison"
        description={
          approved.length > 1
            ? `Boutique : ${shop.name}`
            : "Le prix est calculé avant de confirmer."
        }
        actions={
          <ShopSwitcher shops={approved} shopId={shop.id} basePath={deliveryPaths.create()} />
        }
      />
      <DeliveryForm key={shop.id} shopId={shop.id} points={points} zones={zones} />
    </div>
  );
}
