"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Building2, ChevronRight, Clock, Phone, TriangleAlert, Users } from "lucide-react";
import Link from "next/link";
import { VerificationBadge } from "@/components/shared/verification-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";
import type { Company } from "../types";
import { RoutePattern } from "@/features/shops/components/route-pattern";

const INFO = {
  APPROVED: { text: "Gérer l’équipe de livreurs", icon: Users, tone: "bg-secondary/70" },
  PENDING: { text: "Validation en cours par LAFF", icon: Clock, tone: "bg-amber-500/15" },
  REJECTED: { text: "Dossier refusé, à vérifier", icon: TriangleAlert, tone: "bg-destructive/10" },
  SUSPENDED: { text: "Société suspendue", icon: TriangleAlert, tone: "bg-destructive/10" },
} satisfies Record<Company["status"], { text: string; icon: typeof Users; tone: string }>;

const MotionLink = motion.create(Link);

export function CompanyTile({ company }: { company: Company }) {
  const reduceMotion = useReducedMotion();
  const active = reduceMotion ? undefined : "active";
  const { text, icon: Icon, tone } = INFO[company.status];
  const since = new Date(company.createdAt).toLocaleDateString("fr-FR", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <MotionLink
      href={`${ROUTES.company}/${company.id}`}
      initial="rest"
      animate="rest"
      whileHover={active}
      whileFocus={active}
      whileTap={reduceMotion ? undefined : { scale: 0.985 }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl bg-card ring-1 ring-foreground/10 transition-shadow outline-none hover:shadow-xl hover:shadow-foreground/10 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative h-28 bg-secondary/60">
        <RoutePattern
          seed={String(company.id)}
          stops={company.status === "APPROVED" ? 3 : 0}
          className="absolute inset-0 size-full"
        />
        <div className="absolute top-3 right-3">
          <VerificationBadge status={company.status} />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-4">
        <Avatar className="-mt-7 size-14 rounded-2xl bg-card ring-4 ring-card after:rounded-2xl">
          {company.logoUrl && (
            <AvatarImage src={company.logoUrl} alt="" className="rounded-2xl object-cover" />
          )}
          <AvatarFallback className="rounded-2xl bg-brand text-brand-foreground">
            <Building2 className="size-6" aria-hidden />
          </AvatarFallback>
        </Avatar>

        <p className="mt-3 truncate font-heading text-xl font-bold tracking-tight">{company.name}</p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Phone className="size-3.5" aria-hidden />
          {company.phone}
        </p>
        <p className="mt-1 mb-4 text-xs text-muted-foreground">Depuis {since}</p>

        <div
          className={cn(
            "mt-auto flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium",
            tone,
          )}
        >
          <Icon className="size-4 shrink-0" aria-hidden />
          <span className="min-w-0 flex-1">{text}</span>
          <ChevronRight
            className="size-4 shrink-0 transition-transform group-hover:translate-x-1"
            aria-hidden
          />
        </div>
      </div>
    </MotionLink>
  );
}