import { ArrowLeft, Building2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ROUTES } from "@/config/routes";
import { CompanyForm } from "@/features/company/components/company-form";

export const metadata: Metadata = { title: "Nouvelle société" };

export default function NewCompanyPage() {
  return (
    <div className="mx-auto max-w-md space-y-4">
      <Link
        href={ROUTES.company}
        className="inline-flex min-h-10 items-center gap-2 rounded-full bg-card px-4 text-sm font-medium shadow-sm shadow-foreground/5 hover:bg-muted"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Mes sociétés
      </Link>

      <div className="rounded-[2rem] bg-card p-6 shadow-xl shadow-foreground/5 sm:p-8">
        <div className="mb-6 text-center">
          <span
            aria-hidden
            className="mx-auto flex size-16 items-center justify-center rounded-full bg-brand/15 text-brand"
          >
            <Building2 className="size-7" />
          </span>
          <h1 className="mt-4 font-heading text-2xl font-bold">Nouvelle société</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Après la création, envoyez vos documents pour que LAFF valide votre société.
          </p>
        </div>
        <CompanyForm />
      </div>
    </div>
  );
}