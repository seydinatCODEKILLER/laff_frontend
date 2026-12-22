import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { ShopCard, getShops } from "@/features/shops";

export const metadata: Metadata = { title: "Mes boutiques" };

export default async function ShopsPage() {
  const shops = await getShops();
  const newShop = (
    <Link href={`${ROUTES.merchant}/shops/new`} className={buttonVariants()}>
      Nouvelle boutique
    </Link>
  );

  return (
    <>
      <PageHeader
        title="Mes boutiques"
        description="Les boutiques dont vous êtes propriétaire ou collaborateur."
        actions={shops.length > 0 ? newShop : undefined}
      />
      {shops.length === 0 ? (
        <EmptyState
          title="Vous n'avez pas encore de boutique"
          description="Créez votre première boutique pour demander sa validation et commencer à envoyer des colis."
          action={newShop}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shops.map((shop) => (
            <ShopCard key={shop.id} shop={shop} />
          ))}
        </div>
      )}
    </>
  );
}
