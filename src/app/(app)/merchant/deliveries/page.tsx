import { Package, Plus, Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import {
  DeliveriesPagination,
  DeliveryRow,
  FILTER_STATUSES,
  ShopSwitcher,
  StatusTabs,
  deliveryPaths,
  type DeliveryStatus,
} from "@/features/deliveries";
import { DELIVERIES_PER_PAGE, getDeliveries } from "@/features/deliveries/server";
import { getZones } from "@/features/pricing/server";
import { ShopStatusNotice, getShops } from "@/features/shops";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Livraisons" };

interface SearchParams {
  shop?: string;
  status?: string;
  page?: string;
}

const CARD = "rounded-3xl bg-card shadow-sm shadow-foreground/5";

export default async function DeliveriesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const shops = await getShops();
  const button = cn(buttonVariants({ variant: "brand", size: "lg" }), "rounded-full");

  if (shops.length === 0) {
    return (
      <div className={cn(CARD, "p-6")}>
        <EmptyState
          icon={Store}
          title="Créez d'abord une boutique"
          description="Les livraisons partent d'une boutique validée par LAFF."
          action={
            <Link href={`${ROUTES.merchant}/shops`} className={button}>
              Mes boutiques
            </Link>
          }
        />
      </div>
    );
  }

  const shop =
    shops.find((item) => item.id === params.shop) ??
    shops.find((item) => item.status === "APPROVED") ??
    shops[0];
  const status = FILTER_STATUSES.find((item) => item === params.status) as
    DeliveryStatus | undefined;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const [{ deliveries, total }, zones] = await Promise.all([
    getDeliveries(shop.id, { page, status }),
    getZones(),
  ]);
  const zoneNames = new Map(zones.map((zone) => [zone.id, zone.name]));
  const approved = shop.status === "APPROVED";
  const hrefFor = (target: number) =>
    `${deliveryPaths.list(shop.id)}${status ? `&status=${status}` : ""}&page=${target}`;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Livraisons"
        description={
          shops.length > 1 ? `Boutique : ${shop.name}` : "Suivez et créez vos livraisons."
        }
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <ShopSwitcher shops={shops} shopId={shop.id} basePath={deliveryPaths.list()} />
            {approved && (
              <Link href={deliveryPaths.create(shop.id)} className={button}>
                <Plus aria-hidden />
                Nouvelle livraison
              </Link>
            )}
          </div>
        }
      />

      <ShopStatusNotice status={shop.status} />
      <StatusTabs shopId={shop.id} active={status} />

      {deliveries.length === 0 ? (
        <div className={cn(CARD, "p-6")}>
          <EmptyState
            icon={Package}
            title={status ? "Aucune livraison avec ce statut" : "Aucune livraison pour l'instant"}
            description={
              approved
                ? "Créez une livraison : le prix est calculé avant de confirmer."
                : "Une fois votre boutique validée, vous pourrez créer vos livraisons ici."
            }
            action={
              approved && !status ? (
                <Link href={deliveryPaths.create(shop.id)} className={button}>
                  <Plus aria-hidden />
                  Créer une livraison
                </Link>
              ) : undefined
            }
          />
        </div>
      ) : (
        <>
          <ul className={cn(CARD, "divide-y divide-foreground/5 overflow-hidden")}>
            {deliveries.map((delivery) => (
              <li key={delivery.id}>
                <DeliveryRow delivery={delivery} zoneNames={zoneNames} />
              </li>
            ))}
          </ul>
          <DeliveriesPagination
            page={page}
            total={total}
            perPage={DELIVERIES_PER_PAGE}
            hrefFor={hrefFor}
          />
        </>
      )}
    </div>
  );
}