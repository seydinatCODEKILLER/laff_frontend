"use client";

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

  return (
    <section className="rounded-2xl bg-sidebar p-6 text-sidebar-foreground sm:p-8">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className={cn(
            "size-3 rounded-full",
            online ? "bg-success shadow-[0_0_0_4px] shadow-success/25" : "bg-sidebar-foreground/30",
          )}
        />
        <h2 className="font-heading text-2xl font-bold font-stretch-94%">
          {online ? "Vous êtes en ligne" : "Vous êtes hors ligne"}
        </h2>
      </div>
      <p className="mt-2 max-w-md text-sm text-sidebar-foreground/70">
        {approved
          ? online
            ? "LAFF peut vous proposer des livraisons dans vos zones. Passez hors ligne quand vous arrêtez."
            : "Passez en ligne pour recevoir des propositions dans vos zones."
          : copy.description}
      </p>

      {approved && (
        <Button
          variant={online ? "outline" : "brand"}
          size="lg"
          className={cn("mt-6", online && "bg-transparent text-sidebar-foreground")}
          disabled={update.isPending}
          onClick={() => update.mutate({ isAvailable: !online })}
        >
          {update.isPending ? "Un instant…" : online ? "Passer hors ligne" : "Passer en ligne"}
        </Button>
      )}
      {update.error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {getErrorMessage(update.error)}
        </p>
      )}
    </section>
  );
}
