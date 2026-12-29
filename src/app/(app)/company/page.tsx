import { Building2, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { CompanyTile } from "@/features/company/components/company-tile";
import { getCompanies } from "@/features/company/server";

export const metadata: Metadata = { title: "Mes sociétés" };

export default async function CompanyHomePage() {
  const companies = await getCompanies();
  const create = (
    <Link
      href={`${ROUTES.company}/new`}
      className={buttonVariants({ variant: "brand", size: "lg" })}
    >
      <Plus className="size-4" aria-hidden />
      Nouvelle société
    </Link>
  );

  return (
    <>
      <PageHeader
        title="Mes sociétés"
        description="Gérez votre équipe de livreurs et les livraisons qu'on vous confie."
        actions={companies.length > 0 ? create : undefined}
      />
      {companies.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Créez votre première société"
          description="Elle sera validée par LAFF avant de pouvoir recevoir des livraisons."
          action={create}
        />
      ) : (
        <ul className="space-y-3">
          {companies.map((company) => (
            <li key={company.id}>
              <CompanyTile company={company} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
