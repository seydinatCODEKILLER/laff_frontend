"use client";

import { motion, MotionConfig } from "framer-motion";
import { CircleCheck, Package, TriangleAlert, Truck } from "lucide-react";
import { AnimatedNumber } from "@/components/shared/motion";
import { cn } from "@/lib/utils";
import type { ClientKpis as Kpis } from "../types";

export function ClientKpis({ kpis }: { kpis: Kpis }) {
  const stats = [
    {
      label: "En route",
      value: kpis.enRoute,
      hint: "Livreur assigné ou colis collecté",
      icon: Truck,
      main: true,
    },
    {
      label: "En préparation",
      value: kpis.preparing,
      hint: "Boutique ou attente d’un livreur",
      icon: Package,
    },
    { label: "Livrées", value: kpis.delivered, hint: `${kpis.total} au total`, icon: CircleCheck },
    { label: "Soucis", value: kpis.issues, hint: "Annulations et incidents", icon: TriangleAlert },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(({ label, value, hint, icon: Icon, main }, index) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06 }}
            className={cn(
              "relative overflow-hidden rounded-3xl p-5",
              main ? "bg-sidebar text-sidebar-foreground" : "bg-card ring-1 ring-foreground/10",
            )}
          >
            <Icon aria-hidden className="absolute -right-4 -bottom-4 size-24 opacity-[0.07]" />
            <span
              aria-hidden
              className={cn(
                "mb-4 flex size-10 items-center justify-center rounded-xl",
                main ? "bg-brand text-brand-foreground" : "bg-brand/15",
              )}
            >
              <Icon className="size-5" />
            </span>
            <dt className="text-sm opacity-75">{label}</dt>
            <dd className="font-heading text-4xl font-extrabold tabular-nums">
              <AnimatedNumber value={value} />
            </dd>
            <dd className="mt-1 text-xs opacity-60">{hint}</dd>
          </motion.div>
        ))}
      </dl>
    </MotionConfig>
  );
}
