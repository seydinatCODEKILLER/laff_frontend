import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { CompanyForm } from "@/features/company/components/company-form";

export const metadata: Metadata = { title: "Nouvelle société" };

export default function NewCompanyPage() {
  return (
    <>
      <PageHeader
        title="Nouvelle société"
        description="Après la création, envoyez vos documents pour que LAFF valide votre société."
      />
      <div className="max-w-xl rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
        <CompanyForm />
      </div>
    </>
  );
}
