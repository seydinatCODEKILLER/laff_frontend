import type { Metadata } from "next";
import { CompanyForm } from "@/features/company/components/company-form";
import { getCompany } from "@/features/company/server";

export const metadata: Metadata = { title: "Informations" };

export default async function CompanySettingsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const company = await getCompany(companyId);

  return (
    <section className="max-w-xl rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
      <h2 className="mb-5 font-heading text-lg font-bold font-stretch-94%">Coordonnées</h2>
      <CompanyForm company={company} />
    </section>
  );
}