"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MapPin, Navigation } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { COURIER_STATUS_COPY } from "../labels";
import { useUpdateCourier } from "../queries";
import type { CourierProfile } from "../types";

function Radar({ active }: { active: boolean }) {
  const reduceMotion = useReducedMotion();

  return (
    <div aria-hidden className="relative flex size-20 shrink-0 items-center justify-center">
      {active &&
        !reduceMotion &&
        [0, 1, 2].map((ring) => (
          <motion.span
            key={ring}
            className="absolute inset-0 rounded-full border-2 border-brand"
            initial={{ scale: 0.6, opacity: 0.8 }}
            animate={{ scale: 1.9, opacity: 0 }}
            transition={{ duration: 2.4, delay: ring * 0.8, repeat: Infinity, ease: "easeOut" }}
          />
        ))}
      <span
        className={cn(
          "relative flex size-14 items-center justify-center rounded-full transition-colors",
          active ? "bg-brand text-brand-foreground" : "bg-sidebar-foreground/10",
        )}
      >
        <Navigation className="size-6" />
      </span>
    </div>
  );
}

/** Le geste principal du livreur : se mettre en ligne pour recevoir des propositions */
export function AvailabilityCard({ courier }: { courier: CourierProfile }) {
  const update = useUpdateCourier();
  const approved = courier.status === "APPROVED";
  const online = courier.isAvailable;
  const copy = COURIER_STATUS_COPY[courier.status];
  const zonesCount = courier.zones.length;

  return (
    <section className="relative overflow-hidden rounded-3xl bg-sidebar p-6 text-sidebar-foreground sm:p-8">
      {/* Plan de quartier */}
      <svg
        aria-hidden
        viewBox="0 0 400 200"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <g transform="rotate(-10 200 100)" stroke="currentColor" strokeOpacity="0.06" fill="none">
          <path d="M-60 50H460M-60 150H460" strokeWidth="12" />
          <path d="M60 -60V260M180 -60V260M310 -60V260" strokeWidth="7" />
        </g>
      </svg>

      <div className="relative">
        <div className="flex items-center gap-4">
          <Radar active={approved && online} />
          <h2 className="min-w-0 flex-1 font-heading text-2xl font-bold">
            {online ? "Vous êtes en ligne" : "Vous êtes hors ligne"}
          </h2>
          {approved && (
            <Switch
              checked={online}
              disabled={update.isPending}
              onCheckedChange={(checked) => update.mutate({ isAvailable: checked })}
              aria-label="Disponibilité pour les livraisons"
              className="mr-3 shrink-0 scale-[1.75] cursor-pointer data-[state=checked]:bg-success data-[state=unchecked]:bg-sidebar-foreground/25 data-checked:bg-success data-unchecked:bg-sidebar-foreground/25"
            />
          )}
        </div>

        <p aria-live="polite" className="mt-4 text-sm text-sidebar-foreground/70">
          {!approved
            ? copy.description
            : update.isPending
              ? "Un instant…"
              : online
                ? "LAFF peut vous proposer des livraisons dans vos zones."
                : "Passez en ligne pour recevoir des propositions dans vos zones."}
        </p>

        {approved && online && zonesCount > 0 && (
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-sidebar-foreground/10 px-3 py-1.5 text-xs">
            <MapPin className="size-3.5" aria-hidden />
            {zonesCount} zone{zonesCount > 1 ? "s" : ""} active{zonesCount > 1 ? "s" : ""}
          </p>
        )}

        {update.error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {getErrorMessage(update.error)}
          </p>
        )}
      </div>
    </section>
  );
}
