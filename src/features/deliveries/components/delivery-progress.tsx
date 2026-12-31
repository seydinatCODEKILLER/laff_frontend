import { Ban, Bike, Check, House, Package, TriangleAlert, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DeliveryDetail, DeliveryStatus } from "../types";
import { GrowBar } from "@/components/shared/motion";

const STEPS: { status: DeliveryStatus; label: string }[] = [
  { status: "CONFIRMED", label: "Confirmée" },
  { status: "ASSIGNED", label: "Livreur assigné" },
  { status: "PICKED_UP", label: "Colis collecté" },
  { status: "IN_TRANSIT", label: "En route" },
  { status: "DELIVERED", label: "Livrée" },
];

const ICONS = [Check, UserCheck, Package, Bike, House];

type Progress = Pick<DeliveryDetail, "status" | "history">;

/** Dernière étape atteinte. Après un incident, on retrouve où en était la livraison. */
function reachedIndex({ status, history }: Progress): number {
  const current =
    status === "INCIDENT"
      ? ([...history].reverse().find((entry) => entry.status !== "INCIDENT")?.status ?? status)
      : status;
  return STEPS.findIndex((step) => step.status === current);
}

/** Avancement de la livraison : de la confirmation à la remise du colis */
export function DeliveryProgress({ delivery }: { delivery: Progress }) {
  if (delivery.status === "CANCELLED") {
    const reason = [...delivery.history]
      .reverse()
      .find((entry) => entry.status === "CANCELLED")?.note;
    return (
      <div role="status" className="flex gap-3 rounded-3xl bg-muted p-5 text-sm">
        <Ban className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        <div>
          <p className="font-semibold">Livraison annulée</p>
          {reason && <p className="text-muted-foreground">Motif : {reason}</p>}
        </div>
      </div>
    );
  }

  const reached = reachedIndex(delivery);
  const incident = delivery.status === "INCIDENT";

  return (
    <section
      aria-label="Avancement de la livraison"
      className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5 sm:p-6"
    >
      {incident && (
        <p
          role="alert"
          className="mb-4 flex gap-2 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive"
        >
          <TriangleAlert className="size-5 shrink-0" aria-hidden />
          Un incident a été signalé sur cette livraison. Contactez LAFF pour en savoir plus.
        </p>
      )}
      <p className="mb-3 font-semibold sm:hidden">
        {STEPS[reached]?.label ?? "En attente de confirmation"}
      </p>
      <ol className="grid grid-cols-5">
        {STEPS.map((step, index) => {
          const Icon = ICONS[index];
          const done = index <= reached;
          const current = index === reached;
          return (
            <li
              key={step.status}
              aria-current={current ? "step" : undefined}
              className="relative flex flex-col items-center text-center"
            >
              {index > 0 && (
                <span aria-hidden className="absolute top-5 right-1/2 h-1 w-full bg-muted">
                  {done && (
                    <GrowBar
                      axis="x"
                      delay={index * 0.25}
                      className={cn("block h-full", incident ? "bg-destructive" : "bg-brand")}
                    />
                  )}
                </span>
              )}
              <span
                aria-hidden
                className={cn(
                  "relative z-10 flex size-11 items-center justify-center rounded-2xl ring-4 ring-card",
                  !done
                    ? "bg-muted text-muted-foreground"
                    : incident
                      ? "bg-destructive text-white"
                      : "bg-brand text-brand-foreground",
                )}
              >
                {current && !incident && delivery.status !== "DELIVERED" && (
                  <span className="absolute inset-0 rounded-2xl bg-brand opacity-40 motion-safe:animate-ping" />
                )}
                <Icon className="relative size-5" />
              </span>
              <span
                className={cn(
                  "sr-only mt-2 text-xs sm:not-sr-only sm:block",
                  done ? "font-medium" : "text-muted-foreground",
                )}
              >
                {step.label}
                <span className="sr-only">{done ? " : atteinte" : " : à venir"}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
