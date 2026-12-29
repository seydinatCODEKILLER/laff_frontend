import { ROUTES } from "@/config/routes";
import { CompanyHeader } from "@/features/company/components/company-header";
import { CompanyNav } from "@/features/company/components/company-nav";
import { CompanyStatusNotice } from "@/features/company/components/company-status-notice";
import { getCompany } from "@/features/company/server";

export default async function CompanyLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const company = await getCompany(companyId);

  return (
    <>
      <CompanyHeader company={company} />
      <CompanyNav companyId={companyId} />
      <CompanyStatusNotice
        status={company.status}
        documentsHref={`${ROUTES.company}/${companyId}/documents`}
      />
      {children}
    </>
  );
}