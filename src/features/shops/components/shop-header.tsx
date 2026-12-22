import { ArrowLeft, CalendarDays, Phone, Store } from "lucide-react";
import type { ComponentProps } from "react";
import Link from "next/link";
import { VerificationBadge } from "@/components/shared/verification-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ROUTES } from "@/config/routes";
import { formatShopSince } from "../format";

interface ShopHeaderProps {
  shop: {
    name: string;
    phone: string;
    logoUrl: string | null;
    status: ComponentProps<typeof VerificationBadge>["status"];
    createdAt: string;
  };
}

/** En-tête du dossier de boutique : retour, logo, nom, statut et repères */
export function ShopHeader({ shop }: ShopHeaderProps) {
  return (
    <header>
      <Link
        href={`${ROUTES.merchant}/shops`}
        className="-ml-1 inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Mes boutiques
      </Link>

      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
        <Avatar className="size-20 rounded-3xl bg-card ring-1 ring-foreground/15 after:rounded-3xl sm:size-24">
          {shop.logoUrl && <AvatarImage src={shop.logoUrl} alt="" className="rounded-3xl" />}
          <AvatarFallback className="rounded-3xl bg-brand text-brand-foreground">
            <Store className="size-9" aria-hidden />
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="min-w-0 truncate font-heading text-3xl font-extrabold tracking-tight font-stretch-94% sm:text-4xl">
              {shop.name}
            </h1>
            <VerificationBadge status={shop.status} />
          </div>
          <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <dt className="sr-only">Téléphone</dt>
              <Phone className="size-3.5" aria-hidden />
              <dd>{shop.phone}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <dt className="sr-only">Création</dt>
              <CalendarDays className="size-3.5" aria-hidden />
              <dd>{formatShopSince(shop.createdAt)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </header>
  );
}