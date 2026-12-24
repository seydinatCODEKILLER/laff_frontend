// src/app/(app)/admin/pricing/page.tsx (ou ton chemin actuel)
import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { TariffMatrix } from "@/features/pricing/admin/components/tariff-matrix";
import { TariffOverview } from "@/features/pricing/admin/components/tariff-overview";
import { ZonesSection } from "@/features/pricing/admin/components/zones-section";
import { getAdminZones, getTariffs } from "@/features/pricing/admin/server";

export const metadata: Metadata = { title: "Zones et tarifs" };

export default async function PricingPage() {
  const [zones, tariffs] = await Promise.all([getAdminZones(), getTariffs()]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Zones et tarifs"
        description="Les zones définissent où LAFF livre. Chaque trajet entre deux zones a son prix."
      />
      <TariffOverview zones={zones} tariffs={tariffs} />
      <ZonesSection zones={zones} />
      <TariffMatrix zones={zones} tariffs={tariffs} />
    </div>
  );
}