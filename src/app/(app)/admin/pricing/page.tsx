import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { TariffMatrix } from "@/features/pricing/admin/components/tariff-matrix";
import { ZonesSection } from "@/features/pricing/admin/components/zones-section";
import { getAdminZones, getTariffs } from "@/features/pricing/admin/server";

export const metadata: Metadata = { title: "Zones et tarifs" };

export default async function PricingPage() {
  const [zones, tariffs] = await Promise.all([getAdminZones(), getTariffs()]);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Zones et tarifs"
        description="Les zones définissent où LAFF livre. Chaque trajet entre deux zones a son prix."
      />
      <div className="space-y-6">
        <ZonesSection zones={zones} />
        <TariffMatrix zones={zones} tariffs={tariffs} />
      </div>
    </div>
  );
}
