"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { PROGRESS_STEPS, STATUS_COPY, progressIndex } from "../copy";
import type { TrackedDelivery } from "../types";

const ROUTE = "M40 64 C90 64 110 26 170 34 S250 76 300 60 S340 30 360 30";

export function TrackingHero({ delivery }: { delivery: TrackedDelivery }) {
  const reduceMotion = useReducedMotion();
  const copy = STATUS_COPY[delivery.status];
  const problem = delivery.status === "INCIDENT" || delivery.status === "CANCELLED";
  const progress = `${(progressIndex(delivery) / (PROGRESS_STEPS.length - 1)) * 100}%`;

  return (
    <section className="overflow-hidden rounded-3xl bg-sidebar text-sidebar-foreground">
      <div className="px-6 pt-7 sm:px-8">
        <p className="text-sm text-sidebar-foreground/70">
          Bonjour {delivery.recipientName.split(" ")[0]}
        </p>
        <h1
          className={cn(
            "mt-2 font-heading text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl",
            problem && "text-sidebar-primary",
          )}
        >
          {copy.title}
        </h1>
        <p className="mt-3 max-w-md text-sidebar-foreground/75">{copy.detail}</p>
      </div>

      <svg
        aria-hidden
        viewBox="0 0 400 90"
        preserveAspectRatio="xMidYMid slice"
        className="mt-2 h-24 w-full"
      >
        <g stroke="currentColor" strokeOpacity="0.07" fill="none">
          <path d="M0 18H400M0 76H400" strokeWidth="8" />
          <path d="M70 0V90M140 0V90M230 0V90M325 0V90" strokeWidth="5" />
        </g>
        <path
          d={ROUTE}
          fill="none"
          stroke="var(--brand)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="1 8"
        />
        <g fill="var(--sidebar)" stroke="var(--brand)" strokeWidth="3">
          <circle cx="40" cy="64" r="5" />
          <circle cx="360" cy="30" r="5" />
        </g>
        {!problem && (
          <motion.g
            style={{ offsetPath: `path("${ROUTE}")`, offsetRotate: "0deg" }}
            initial={reduceMotion ? false : { offsetDistance: "0%" }}
            animate={{ offsetDistance: progress }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
          >
            <circle r="13" fill="var(--brand)" opacity="0.25" />
            <circle r="7" fill="var(--brand)" stroke="var(--sidebar)" strokeWidth="2.5" />
          </motion.g>
        )}
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sidebar-foreground/10 px-6 py-4 text-sm sm:px-8">
        <span className="inline-flex items-center gap-1.5">
          {delivery.fromZone.name}
          <ArrowRight className="size-3.5" aria-hidden />
          {delivery.toZone.name}
        </span>
        <span className="font-mono text-sidebar-foreground/70">{delivery.reference}</span>
      </div>
    </section>
  );
}