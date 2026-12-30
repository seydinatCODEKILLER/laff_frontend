"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ChevronRight, MapPinPlus, Phone, Store } from "lucide-react";
import Link from "next/link";
import { VerificationBadge } from "@/components/shared/verification-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";
import { formatShopSince } from "../format";
import type { ShopWithPoints } from "../types";
import { RoutePattern } from "./route-pattern";

const MotionLink = motion.create(Link);

export function ShopCard({ shop }: { shop: ShopWithPoints }) {
  const reduceMotion = useReducedMotion();
  const count = shop.pickupPointCount;
  const noPoint = count === 0;
  const active = reduceMotion ? undefined : "active";

  return (
    <MotionLink
      href={`${ROUTES.merchant}/shops/${shop.id}`}
      initial="rest"
      animate="rest"
      whileHover={active}
      whileFocus={active}
      whileTap={reduceMotion ? undefined : { scale: 0.985 }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl bg-card ring-1 ring-foreground/10 transition-shadow outline-none hover:shadow-xl hover:shadow-foreground/10 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative h-28 bg-secondary/60">
        <RoutePattern seed={String(shop.id)} stops={count} className="absolute inset-0 size-full" />
        <div className="absolute top-3 right-3">
          <VerificationBadge status={shop.status} />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-4">
        <Avatar className="-mt-7 size-14 rounded-2xl bg-card ring-4 ring-card after:rounded-2xl">
          {shop.logoUrl && <AvatarImage src={shop.logoUrl} alt="" className="rounded-2xl" />}
          <AvatarFallback className="rounded-2xl bg-brand text-brand-foreground">
            <Store className="size-6" aria-hidden />
          </AvatarFallback>
        </Avatar>

        <p className="mt-3 truncate font-heading text-xl font-bold tracking-tight">{shop.name}</p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Phone className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate tabular-nums">{shop.phone}</span>
        </p>
        <p className="mt-1 mb-4 text-xs text-muted-foreground">{formatShopSince(shop.createdAt)}</p>

        <div
          className={cn(
            "mt-auto flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-medium",
            noPoint ? "bg-brand text-brand-foreground" : "bg-secondary/70",
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            {noPoint && <MapPinPlus className="size-4 shrink-0" aria-hidden />}
            <span className="truncate">
              {noPoint
                ? "Ajouter un point de collecte"
                : `${count} point${count > 1 ? "s" : ""} de collecte`}
            </span>
          </span>
          <ChevronRight
            className="size-4 shrink-0 transition-transform group-hover:translate-x-1"
            aria-hidden
          />
        </div>
      </div>
    </MotionLink>
  );
}