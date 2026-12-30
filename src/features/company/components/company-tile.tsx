import { Building2, ChevronRight, Phone, Users } from "lucide-react";
import Link from "next/link";
import { VerificationBadge } from "@/components/shared/verification-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";
import type { Company } from "../types";

const INFO: Record<Company["status"], string> = {
  APPROVED: "Gérer l’équipe de livreurs",
  PENDING: "Validation en cours par LAFF",
  REJECTED: "Dossier refusé, à vérifier",
  SUSPENDED: "Société suspendue",
};

export function CompanyTile({ company }: { company: Company }) {
  const since = new Date(company.createdAt).toLocaleDateString("fr-FR", {
    month: "short",
    year: "numeric",
  });

  return (
    <Link
      href={`${ROUTES.company}/${company.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl bg-card ring-1 ring-foreground/10 outline-none transition-shadow hover:shadow-lg hover:shadow-foreground/10 hover:ring-foreground/25 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex h-24 items-start justify-end bg-muted/70 bg-[repeating-linear-gradient(120deg,transparent_0_34px,rgba(120,130,140,0.12)_34px_35px)] p-5">
        <VerificationBadge status={company.status} />
      </div>

      <div className="flex flex-1 flex-col px-6 pb-5">
        <Avatar className="-mt-11 size-22 rounded-2xl ring-4 ring-card after:rounded-2xl">
          {company.logoUrl && (
            <AvatarImage src={company.logoUrl} alt="" className="rounded-2xl object-cover" />
          )}
          <AvatarFallback className="rounded-2xl bg-brand text-brand-foreground">
            <Building2 className="size-8" aria-hidden />
          </AvatarFallback>
        </Avatar>

        <p className="mt-4 truncate font-heading text-2xl font-bold">{company.name}</p>
        <p className="mt-1 flex items-center gap-2 text-muted-foreground">
          <Phone className="size-4" aria-hidden />
          {company.phone}
        </p>

        <p
          className={cn(
            "mt-5 flex items-center gap-3 rounded-2xl p-3.5 text-sm",
            company.status === "APPROVED"
              ? "bg-muted/60 text-muted-foreground"
              : "bg-amber-500/15 font-medium",
          )}
        >
          <Users className="size-4 shrink-0" aria-hidden />
          {INFO[company.status]}
        </p>

        <div className="mt-auto flex items-center justify-between pt-4 text-sm">
          <span className="text-muted-foreground">Depuis {since}</span>
          <span className="inline-flex items-center gap-1 font-medium">
            Gérer
            <ChevronRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
        </div>
      </div>
    </Link>
  );
}