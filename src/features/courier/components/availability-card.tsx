"use client";

import { MapPin, Power, PowerOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { COURIER_STATUS_COPY } from "../labels";
import { useUpdateCourier } from "../queries";
import type { CourierProfile } from "../types";

/** Le geste principal du livreur : se mettre en ligne pour recevoir des propositions */
export function AvailabilityCard({ courier }: { courier: CourierProfile }) {
  const update = useUpdateCourier();
  const approved = courier.status === "APPROVED";
  const online = courier.isAvailable;
  const copy = COURIER_STATUS_COPY[courier.status];
  const zonesCount = courier.zones.length;

  return (
    <section className="relative overflow-hidden rounded-2xl bg-sidebar p-6 text-sidebar-foreground sm:p-8">
      {/* Halo ambré quand en ligne */}
      {approved && online && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,196,0,0.14),transparent_60%)]"
        />
      )}

      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="relative flex size-3 items-center justify-center">
              {approved && online && (
                <span
                  aria-hidden
                  className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success/50"
                />
              )}
              <span
                className={cn(
                  "relative inline-flex size-3 rounded-full",
                  online
                    ? "bg-success shadow-[0_0_0_4px] shadow-success/25"
                    : "bg-sidebar-foreground/30",
                )}
              />
            </span>
            <h2 className="font-heading text-2xl font-bold font-stretch-94%">
              {online ? "Vous êtes en ligne" : "Vous êtes hors ligne"}
            </h2>
          </div>
          {approved && (
            <span
              className={cn(
                "hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 sm:inline-flex",
                online
                  ? "bg-success/15 text-success ring-success/30"
                  : "bg-sidebar-foreground/10 text-sidebar-foreground/70 ring-sidebar-foreground/15",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "size-1.5 rounded-full",
                  online ? "bg-success" : "bg-sidebar-foreground/50",
                )}
              />
              {online ? "En ligne" : "Hors ligne"}
            </span>
          )}
        </div>

        <p className="mt-3 max-w-md text-sm text-sidebar-foreground/70">
          {approved
            ? online
              ? "LAFF peut vous proposer des livraisons dans vos zones. Passez hors ligne quand vous arrêtez."
              : "Passez en ligne pour recevoir des propositions dans vos zones."
            : copy.description}
        </p>

        {approved && online && zonesCount > 0 && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sidebar-foreground/10 px-2.5 py-1 text-xs text-sidebar-foreground/80">
            <MapPin className="size-3.5" aria-hidden />
            {zonesCount} zone{zonesCount > 1 ? "s" : ""} active{zonesCount > 1 ? "s" : ""}
          </p>
        )}

        {approved && (
          <Button
            variant={online ? "outline" : "brand"}
            size="lg"
            className={cn(
              "mt-6 w-full sm:w-auto",
              online &&
                "border-sidebar-foreground/20 bg-transparent text-sidebar-foreground hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground",
            )}
            disabled={update.isPending}
            onClick={() => update.mutate({ isAvailable: !online })}
          >
            {online ? <PowerOff aria-hidden /> : <Power aria-hidden />}
            {update.isPending
              ? "Un instant…"
              : online
                ? "Passer hors ligne"
                : "Passer en ligne"}
          </Button>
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