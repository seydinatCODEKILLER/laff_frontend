import { Ban, Check, TriangleAlert } from "lucide-react";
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
      <div role="status" className="flex items-start gap-3 rounded-2xl bg-muted p-5 text-sm">
        <Ban className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
        <div>
          <p className="font-medium">Livraison annulée</p>
          {reason && <p className="mt-0.5 text-muted-foreground">Motif : {reason}</p>}
        </div>
      </div>
    );
  }

  const reached = reachedIndex(delivery);
  const incident = delivery.status === "INCIDENT";

  return (
    <section
      aria-label="Avancement de la livraison"
      className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6"
    >
      {incident && (
        <p
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl bg-destructive/10 p-3 text-sm text-destructive"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          Un incident a été signalé sur cette livraison. Contactez LAFF pour en savoir plus.
        </p>
      )}
      <ol className="grid grid-cols-5">
        {STEPS.map((step, index) => {
          const done = index <= reached;
          const next = index === reached + 1 && !incident;
          return (
            <li
              key={step.status}
              aria-current={index === reached ? "step" : undefined}
              className="relative flex flex-col items-center gap-2 text-center"
            >
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-3.5 left-1/2 w-full border-t-2 border-dashed",
                    index < reached ? "border-brand" : "border-border",
                  )}
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  "relative z-10 flex size-7 items-center justify-center rounded-full border-2",
                  done
                    ? "border-brand bg-brand text-brand-foreground"
                    : next
                      ? "border-brand bg-card"
                      : "border-border bg-card",
                )}
              >
                {done && <Check className="size-4" strokeWidth={3} />}
              </span>
              <span
                className={cn(
                  "text-xs leading-tight sm:text-sm",
                  done || next ? "font-medium" : "text-muted-foreground",
                )}
              >
                {step.label}
                <span className="sr-only">
                  {done ? " : terminé" : next ? " : prochaine étape" : " : à venir"}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
