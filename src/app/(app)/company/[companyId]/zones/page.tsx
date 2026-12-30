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
    <CompanyZones
      companyId={companyId}
      zones={zones}
      selectedIds={(company.zones ?? []).map((zone) => zone.id)}
    />
  );
}