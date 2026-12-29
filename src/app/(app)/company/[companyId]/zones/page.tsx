import type { Metadata } from "next";
import { CompanyZones } from "@/features/company/components/company-zones";
import { getCompany } from "@/features/company/server";
import { getZones } from "@/features/pricing/server";

export const metadata: Metadata = { title: "Zones" };

export default async function CompanyZonesPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const [company, zones] = await Promise.all([getCompany(companyId), getZones()]);

  return (
    <section className="max-w-2xl rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
      <h2 className="font-heading text-lg font-bold font-stretch-94%">Zones de collecte</h2>
      <p className="mt-1 mb-5 text-sm text-muted-foreground">
        LAFF ne vous propose que les livraisons dont le colis est à récupérer dans ces zones.
      </p>
      <CompanyZones
        companyId={companyId}
        zones={zones}
        selectedIds={(company.zones ?? []).map((zone) => zone.id)}
      />
    </section>
  );
}
