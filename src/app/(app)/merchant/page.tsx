import { Package, Plus, Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { buttonVariants } from "@/components/ui/button";
import { deliveryPaths } from "@/features/deliveries";
import {
  DashboardActivity,
  DashboardRecent,
  DashboardStats,
  DashboardStatus,
  DashboardWork,
  getMerchantOverview,
} from "@/features/merchant";
import { getZones } from "@/features/pricing/server";
import { NewShopButton, ShopOnboarding } from "@/features/shops";
import { requireSession } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Tableau de bord" };

/** Rappel discret quand des boutiques attendent la validation LAFF. */
function PendingShopsNotice({ count }: { count: number }) {
  const message =
    count > 1
      ? `${count} boutiques sont en attente de validation par LAFF. Vous pourrez y créer des livraisons dès qu'elles seront validées.`
      : "Une boutique est en attente de validation par LAFF. Vous pourrez y créer des livraisons dès qu'elle sera validée.";
  return (
    <div
      role="status"
      className="flex items-start gap-2.5 rounded-lg border border-brand/50 bg-brand/10 p-3 text-sm"
    >
      <Store className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>{message}</p>
    </div>
  );
}

export default async function MerchantHomePage() {
  const [user, overview, zones] = await Promise.all([
    requireSession(),
    getMerchantOverview(),
    getZones(),
  ]);

  if (overview.shops.length === 0) return <ShopOnboarding />;

  const approvedShop = overview.shops.find((shop) => shop.status === "APPROVED");
  const pendingShops = overview.shops.filter((shop) => shop.status !== "APPROVED");
  const zoneNames = new Map(zones.map((zone) => [zone.id, zone.name]));
  const empty = overview.kpis.total === 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title={`Bonjour, ${user.firstName}`}
        description={
          overview.shops.length > 1
            ? `Voici l'activité de vos ${overview.shops.length} boutiques.`
            : "Voici l'activité de votre boutique."
        }
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {approvedShop && (
              <Link
                href={deliveryPaths.create(approvedShop.id)}
                className={buttonVariants({ variant: "brand" })}
              >
                <Plus aria-hidden />
                Nouvelle livraison
              </Link>
            )}
            <NewShopButton />
          </div>
        }
      />

      {pendingShops.length > 0 && <PendingShopsNotice count={pendingShops.length} />}

      {empty ? (
        <EmptyState
          icon={Package}
          title="Aucune livraison pour l'instant"
          description={
            approvedShop
              ? "Créez votre première livraison : le prix est calculé avant de confirmer."
              : pendingShops.length > 1
                ? "Vous pourrez créer des livraisons dès que vos boutiques seront validées par LAFF."
                : "Vous pourrez créer des livraisons dès que votre boutique sera validée par LAFF."
          }
          action={
            approvedShop ? (
              <Link
                href={deliveryPaths.create(approvedShop.id)}
                className={buttonVariants({ variant: "brand" })}
              >
                <Plus aria-hidden />
                Créer une livraison
              </Link>
            ) : undefined
          }
        />
      ) : (
        <>
          <DashboardWork kpis={overview.kpis} />
          <DashboardStats kpis={overview.kpis} />
          <div className="grid gap-4 xl:grid-cols-2">
            <DashboardActivity activity={overview.activity} />
            <DashboardStatus
              byStatus={overview.byStatus}
              total={overview.kpis.total}
              partial={overview.partial}
            />
          </div>
          <DashboardRecent recent={overview.recent} zoneNames={zoneNames} />
        </>
      )}
    </div>
  );
}
