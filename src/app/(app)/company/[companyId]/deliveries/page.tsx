import { Package } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { CompanyDeliveryRow } from "@/features/company/components/company-delivery-row";
import { getCompanyDeliveries, getTeam } from "@/features/company/server";
import { getZones } from "@/features/pricing/server";

export const metadata: Metadata = { title: "Livraisons" };

export default async function CompanyDeliveriesPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const [deliveries, team, zones] = await Promise.all([
    getCompanyDeliveries(companyId),
    getTeam(companyId),
    getZones(),
  ]);
  const zoneNames = new Map(zones.map((zone) => [zone.id, zone.name]));
  const courierNames = new Map(
    team.map((courier) => [courier.id, `${courier.user.firstName} ${courier.user.lastName}`]),
  );

  if (deliveries.length === 0) {
    return (
      <div className="rounded-2xl bg-card p-6 shadow-sm shadow-foreground/5">
        <EmptyState
          icon={Package}
          title="Aucune livraison pour le moment"
          description="Les livraisons que vous acceptez apparaissent ici avec le livreur affecté."
        />
      </div>
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-heading text-lg font-bold">Livraisons ({deliveries.length})</h2>
        <p className="text-xs text-muted-foreground">Les 100 plus récentes sont affichées.</p>
      </div>
      <ul className="divide-y divide-foreground/5 rounded-2xl bg-card px-4 shadow-sm shadow-foreground/5 sm:px-5">
        {deliveries.map((delivery) => (
          <li key={delivery.id}>
            <CompanyDeliveryRow
              delivery={delivery}
              zoneNames={zoneNames}
              courierName={
                delivery.courierId ? (courierNames.get(delivery.courierId) ?? null) : null
              }
            />
          </li>
        ))}
      </ul>
    </section>
  );
}