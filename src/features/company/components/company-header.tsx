import { ArrowLeft, Building2, Phone } from "lucide-react";
import Link from "next/link";
import { VerificationBadge } from "@/components/shared/verification-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ROUTES } from "@/config/routes";
import type { Company } from "../types";

export function CompanyHeader({ company }: { company: Company }) {
  return (
    <header>
      <Link
        href={ROUTES.company}
        className="-ml-1 inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Mes sociétés
      </Link>
      <div className="mt-5 flex items-center gap-5">
        <Avatar className="size-20 rounded-3xl bg-card ring-1 ring-foreground/15 after:rounded-3xl">
          {company.logoUrl && <AvatarImage src={company.logoUrl} alt="" className="rounded-3xl" />}
          <AvatarFallback className="rounded-3xl bg-brand text-brand-foreground">
            <Building2 className="size-9" aria-hidden />
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="min-w-0 truncate font-heading text-3xl font-extrabold tracking-tight font-stretch-94%">
              {company.name}
            </h1>
            <VerificationBadge status={company.status} />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Phone className="size-3.5" aria-hidden />
            {company.phone}
          </p>
        </div>
      </div>
    </header>
  );
}
