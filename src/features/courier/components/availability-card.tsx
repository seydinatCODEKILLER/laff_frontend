"use client";

import { MapPin } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { getErrorMessage } from "@/lib/api/errors";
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
    <section className="relative overflow-hidden rounded-[2rem] bg-sidebar p-6 text-sidebar-foreground sm:p-8">
      {approved && online && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,196,0,0.18),transparent_65%)]"
        />
      )}

      <div className="relative">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-heading text-2xl font-bold">
            {online ? "Vous êtes en ligne" : "Vous êtes hors ligne"}
          </h2>
          {approved && (
            <Switch
              checked={online}
              disabled={update.isPending}
              onCheckedChange={(checked) => update.mutate({ isAvailable: checked })}
              aria-label="Disponibilité pour les livraisons"
              className="mr-3 shrink-0 scale-[1.75] cursor-pointer data-checked:bg-success data-unchecked:bg-sidebar-foreground/25 data-[state=checked]:bg-success data-[state=unchecked]:bg-sidebar-foreground/25"
            />
          )}
        </div>

        <p aria-live="polite" className="mt-3 max-w-sm text-sm text-sidebar-foreground/70">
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