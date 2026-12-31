"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MapPinOff } from "lucide-react";
import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { buttonVariants } from "@/components/ui/button";

const ROUTE = "M-10 130 C60 130 80 60 150 70 S230 140 280 100";

export default function NotFound() {
  const reduceMotion = useReducedMotion();

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 text-center">
      <Brand />

      <div
        aria-hidden
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-sidebar text-sidebar-foreground"
      >
        <svg viewBox="0 0 400 180" className="w-full">
          {/* Rues */}
          <g stroke="currentColor" strokeOpacity="0.07" fill="none">
            <path d="M0 45H400M0 140H400" strokeWidth="12" />
            <path d="M80 0V180M200 0V180M320 0V180" strokeWidth="7" />
          </g>

          <path
            d={ROUTE}
            fill="none"
            stroke="var(--brand)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="1 11"
          />
          {/* La suite du trajet n'existe pas */}
          <path
            d="M292 90 L360 46"
            stroke="currentColor"
            strokeOpacity="0.25"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="6 10"
          />

          <motion.g
            style={{ offsetPath: `path("${ROUTE}")`, offsetRotate: "0deg" }}
            initial={reduceMotion ? false : { offsetDistance: "0%" }}
            animate={{ offsetDistance: "100%" }}
            transition={{ duration: 2, ease: "easeInOut" }}
          >
            <circle r="16" fill="var(--brand)" opacity="0.25" />
            <circle r="9" fill="var(--brand)" stroke="var(--sidebar)" strokeWidth="3" />
          </motion.g>
        </svg>

        <span className="absolute top-4 right-4 flex size-12 items-center justify-center rounded-2xl bg-brand text-brand-foreground">
          <MapPinOff className="size-6" />
        </span>
      </div>

      <div>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight">Page introuvable</h1>
        <p className="mt-2 text-muted-foreground">Cette page n’existe pas ou a été déplacée.</p>
      </div>

      <Link href="/" className={buttonVariants({ variant: "brand", size: "lg" })}>
        Retour à l’accueil
      </Link>
    </main>
  );
}
