import { Building2, ChevronRight, Phone } from "lucide-react";
import Link from "next/link";
import { VerificationBadge } from "@/components/shared/verification-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ROUTES } from "@/config/routes";
import type { Company } from "../types";

export function CompanyTile({ company }: { company: Company }) {
  return (
    <Link
      href={`${ROUTES.company}/${company.id}`}
      className="group flex items-center gap-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 transition-shadow outline-none hover:shadow-lg hover:shadow-foreground/10 hover:ring-foreground/25 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Avatar className="size-14 rounded-2xl after:rounded-2xl">
        {company.logoUrl && <AvatarImage src={company.logoUrl} alt="" className="rounded-2xl" />}
        <AvatarFallback className="rounded-2xl bg-brand text-brand-foreground">
          <Building2 className="size-6" aria-hidden />
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate font-heading text-lg font-bold">{company.name}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Phone className="size-3.5" aria-hidden />
          {company.phone}
        </p>
      </div>
      <VerificationBadge status={company.status} />
      <ChevronRight
        className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}
