import { Ban, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DeliveryDetail, DeliveryStatus } from "../types";

const STEPS: { status: DeliveryStatus; label: string }[] = [
  { status: "CONFIRMED", label: "Confirmée" },
  { status: "ASSIGNED", label: "Livreur assigné" },
  { status: "PICKED_UP", label: "Colis collecté" },
  { status: "IN_TRANSIT", label: "En route" },
  { status: "DELIVERED", label: "Livrée" },
];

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
        <p role="alert" className="mb-4 flex gap-2 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">
          <TriangleAlert className="size-5 shrink-0" aria-hidden />
          Un incident a été signalé sur cette livraison. Contactez LAFF pour en savoir plus.
        </p>
      )}
      <p className="mb-3 font-semibold sm:hidden">
        {STEPS[reached]?.label ?? "En attente de confirmation"}
      </p>
      <ol className="grid grid-cols-5 gap-1.5">
        {STEPS.map((step, index) => (
          <li key={step.status} aria-current={index === reached ? "step" : undefined}>
            <span
              aria-hidden
              className={cn(
                "block h-2 rounded-full",
                index > reached ? "bg-muted" : incident ? "bg-destructive" : "bg-brand",
              )}
            />
            <span
              className={cn(
                "sr-only mt-2 text-sm sm:not-sr-only sm:block",
                index <= reached ? "font-medium" : "text-muted-foreground",
              )}
            >
              {step.label}
              <span className="sr-only">{index <= reached ? " : terminé" : " : à venir"}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}