"use client";

import { motion, MotionConfig } from "framer-motion";
import { ArrowRight, Package, ShieldCheck, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { AnimatedNumber } from "@/components/shared/motion";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";

interface WorkQueueProps {
  pendingValidations: number;
  toAssign: number;
  incidents: number;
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
      whileTap={{ scale: 0.98 }}
      className={cn(
        "group relative flex min-h-36 flex-col justify-between gap-4 overflow-hidden rounded-3xl p-5 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        idle ? "border border-foreground/10 bg-card" : "bg-sidebar text-sidebar-foreground",
      )}
    >
      <Icon aria-hidden className="absolute -right-4 -bottom-4 size-24 opacity-[0.07]" />
      <span className="flex items-center justify-between">
        <span
          aria-hidden
          className={cn(
            "flex size-10 items-center justify-center rounded-xl",
            idle
              ? "bg-brand/15"
              : urgent
                ? "bg-destructive text-white"
                : "bg-brand text-brand-foreground",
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

export function WorkQueue({ pendingValidations, toAssign, incidents }: WorkQueueProps) {
  return (
    <MotionConfig reducedMotion="user">
      <section aria-label="À traiter" className="grid gap-3 md:grid-cols-3">
        <Item
          href={`${ROUTES.admin}/verification`}
          icon={ShieldCheck}
          count={pendingValidations}
          label={pendingValidations > 1 ? "dossiers à valider" : "dossier à valider"}
          empty="Aucun dossier en attente"
        />
        <Item
          href={`${ROUTES.admin}/deliveries?status=CONFIRMED`}
          icon={Package}
          count={toAssign}
          label={toAssign > 1 ? "livraisons à attribuer" : "livraison à attribuer"}
          empty="Rien à attribuer"
        />
        <Item
          href={`${ROUTES.admin}/deliveries?status=INCIDENT`}
          icon={TriangleAlert}
          count={incidents}
          label={incidents > 1 ? "incidents ouverts" : "incident ouvert"}
          empty="Aucun incident"
          urgent
        />
      </section>
    </MotionConfig>
  );
}
