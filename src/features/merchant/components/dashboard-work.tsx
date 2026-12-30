"use client";

import { motion, MotionConfig } from "framer-motion";
import { ArrowRight, ClipboardCheck, Package, Truck, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { AnimatedNumber } from "@/components/shared/motion";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";
import type { MerchantKpis } from "../types";

interface DashboardWorkProps {
  kpis: MerchantKpis;
}

const MotionLink = motion.create(Link);

function Item({
  href,
  icon: Icon,
  count,
  label,
  empty,
  urgent,
}: {
  href: string;
  icon: typeof Package;
  count: number;
  label: string;
  empty: string;
  urgent?: boolean;
}) {
  const idle = count === 0;
  return (
    <MotionLink
      href={href}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.97 }}
      className={cn(
        "group relative flex min-h-36 flex-col justify-between gap-4 overflow-hidden rounded-3xl p-5 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        idle ? "bg-card ring-1 ring-foreground/10" : "bg-sidebar text-sidebar-foreground shadow-lg",
      )}
    >
      {/* Grande icône en filigrane */}
      <Icon
        aria-hidden
        className="absolute -right-4 -bottom-4 size-24 opacity-[0.07] transition-transform group-hover:-rotate-12 motion-reduce:transition-none"
      />
      <span className="flex items-center justify-between">
        <span
          aria-hidden
          className={cn(
            "flex size-10 items-center justify-center rounded-xl",
            idle
              ? "bg-muted"
              : urgent
                ? "bg-destructive text-white"
                : "bg-sidebar-primary text-sidebar-primary-foreground",
          )}
        >
          <Icon className="size-5" />
        </span>
        <ArrowRight
          aria-hidden
          className="size-4 opacity-60 transition-transform group-hover:translate-x-1"
        />
      </span>
      <span>
        <span className="block font-heading text-4xl leading-none font-extrabold tabular-nums">
          <AnimatedNumber value={count} />
        </span>
        <span className="mt-1 block text-sm opacity-75">{idle ? empty : label}</span>
      </span>
    </MotionLink>
  );
}

/** Ce que le marchand doit traiter maintenant : la première chose à voir. */
export function DashboardWork({ kpis }: DashboardWorkProps) {
  return (
    <MotionConfig reducedMotion="user">
      <section aria-label="À traiter" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Item
          href={`${ROUTES.merchant}/deliveries?status=NEW`}
          icon={ClipboardCheck}
          count={kpis.toConfirm}
          label={kpis.toConfirm > 1 ? "livraisons à confirmer" : "livraison à confirmer"}
          empty="Rien à confirmer"
        />
        <Item
          href={`${ROUTES.merchant}/deliveries?status=CONFIRMED`}
          icon={Truck}
          count={kpis.awaitingCourier}
          label={kpis.awaitingCourier > 1 ? "livraisons prêtes" : "livraison prête"}
          empty="Aucune attente de livreur"
        />
        <Item
          href={`${ROUTES.merchant}/deliveries`}
          icon={Package}
          count={kpis.enRoute}
          label="colis en route"
          empty="Aucun colis en route"
        />
        <Item
          href={`${ROUTES.merchant}/deliveries?status=INCIDENT`}
          icon={TriangleAlert}
          count={kpis.incidents}
          label={kpis.incidents > 1 ? "incidents à résoudre" : "incident à résoudre"}
          empty="Aucun incident"
          urgent
        />
      </section>
    </MotionConfig>
  );
}