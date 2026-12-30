import { Building2, Plus } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { buttonVariants } from "@/components/ui/button";
import { CompanyTile } from "@/features/company/components/company-tile";
import { CreateCompanyDialog } from "@/features/company/components/create-company-dialog";
import { getCompanies } from "@/features/company/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Mes sociétés" };

export default async function CompanyHomePage() {
  const companies = await getCompanies();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title="Mes sociétés"
        description="Gérez votre équipe de livreurs et les livraisons qu'on vous confie."
      />
      {companies.length === 0 ? (
        <div className="rounded-3xl bg-card p-6 shadow-sm shadow-foreground/5">
          <EmptyState
            icon={Building2}
            title="Créez votre première société"
            description="Elle sera validée par LAFF avant de pouvoir recevoir des livraisons."
            action={
              <CreateCompanyDialog
                className={cn(buttonVariants({ variant: "brand", size: "lg" }), "rounded-full")}
              >
                <Plus className="size-4" aria-hidden />
                Nouvelle société
              </CreateCompanyDialog>
            }
          />
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((company) => (
            <li key={company.id}>
              <CompanyTile company={company} />
            </li>
          ))}
          <li>
            <CreateCompanyDialog className="flex h-full min-h-44 w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-foreground/10 text-sm font-medium text-muted-foreground transition-colors outline-none hover:border-brand/50 hover:bg-brand/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
              <span className="flex size-12 items-center justify-center rounded-full bg-brand/15 text-brand">
                <Plus className="size-5" aria-hidden />
              </span>
              Nouvelle société
            </CreateCompanyDialog>
          </li>
        </ul>
      )}
    </div>
  );
}
