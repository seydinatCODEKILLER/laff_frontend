import { ChevronRight, MapPin, Phone, Store } from "lucide-react";
import Link from "next/link";
import { VerificationBadge } from "@/components/shared/verification-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";
import { formatShopSince } from "../format";
import type { ShopWithPoints } from "../types";

export function ShopCard({ shop }: { shop: ShopWithPoints }) {
  const noPoint = shop.pickupPointCount === 0;

  return (
    <Link
      href={`${ROUTES.merchant}/shops/${shop.id}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10 transition-shadow outline-none hover:shadow-lg hover:shadow-foreground/10 hover:ring-foreground/25 focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Bandeau : le statut de la boutique est la première chose lue */}
      <div className="relative h-20 bg-secondary">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[repeating-linear-gradient(120deg,transparent_0_40px,rgba(15,27,45,0.05)_40px_41px)]"
        />
        <div className="absolute top-3 right-3">
          <VerificationBadge status={shop.status} />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5">
        <Avatar className="-mt-8 size-16 rounded-2xl bg-card ring-4 ring-card after:rounded-2xl">
          {shop.logoUrl && <AvatarImage src={shop.logoUrl} alt="" className="rounded-2xl" />}
          <AvatarFallback className="rounded-2xl bg-brand text-brand-foreground">
            <Store className="size-6" aria-hidden />
          </AvatarFallback>
        </Avatar>

        <p className="mt-3 truncate font-heading text-xl font-bold tracking-tight">{shop.name}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Phone className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{shop.phone}</span>
        </p>

        <div
          className={cn(
            "mt-5 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm",
            noPoint ? "bg-brand/25 font-medium" : "bg-secondary/70 text-muted-foreground",
          )}
        >
          <MapPin className="size-4 shrink-0" aria-hidden />
          <span className="truncate">
            {noPoint
              ? "Ajoutez un point de collecte"
              : `${shop.pickupPointCount} point${shop.pickupPointCount > 1 ? "s" : ""} de collecte`}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground">
          <span>{formatShopSince(shop.createdAt)}</span>
          <span className="inline-flex items-center gap-0.5 font-medium text-foreground">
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