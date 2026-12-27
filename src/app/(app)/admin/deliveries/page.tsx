// src/app/(app)/admin/deliveries/page.tsx
import { Package } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { getAdminDeliveries } from "@/features/deliveries/admin/server";
import { AdminDeliveryRow } from "@/features/deliveries/admin/components/delivery-row";
import {
  ADMIN_TABS,
  AdminStatusTabs,
  adminDeliveriesHref,
} from "@/features/deliveries/admin/components/status-tabs";
import { DeliveriesPagination } from "@/features/deliveries/components/deliveries-pagination";
import { DELIVERIES_PER_PAGE } from "@/features/deliveries/server";
import { getZones } from "@/features/pricing/server";

export const metadata: Metadata = { title: "Livraisons" };

export default async function AdminDeliveriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const active = ADMIN_TABS.find((tab) => tab.value === params.status)?.value ?? "CONFIRMED";
  const status = active === "all" ? undefined : active;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const [{ deliveries, total }, zones] = await Promise.all([
    getAdminDeliveries({ page, status }),
    getZones(),
  ]);
  const zoneNames = new Map(zones.map((zone) => [zone.id, zone.name]));

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        title="Livraisons"
        description="Attribuez les livraisons confirmées et suivez les autres, toutes boutiques confondues."
      />
      <AdminStatusTabs active={active} />

      {deliveries.length === 0 ? (
        <EmptyState
          icon={Package}
          title={
            active === "CONFIRMED" ? "Rien à attribuer" : "Aucune livraison avec ce statut"
          }
          description={
            active === "CONFIRMED"
              ? "Les livraisons confirmées par les commerçants apparaîtront ici."
              : undefined
          }
        />
      ) : (
        <>
          <ul className="space-y-3">
            {deliveries.map((delivery) => (
              <li key={delivery.id}>
                <AdminDeliveryRow delivery={delivery} zoneNames={zoneNames} />
              </li>
            ))}
          </ul>
          <DeliveriesPagination
            page={page}
            total={total}
            perPage={DELIVERIES_PER_PAGE}
            hrefFor={(target) => adminDeliveriesHref(active, target)}
          />
        </>
      )}
    </div>
  );
}