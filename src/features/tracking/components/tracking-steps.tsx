import { cn } from "@/lib/utils";
import { PROGRESS_STEPS, progressIndex } from "../copy";
import type { TrackedDelivery } from "../types";

export function TrackingSteps({ delivery }: { delivery: TrackedDelivery }) {
  const current = progressIndex(delivery);
  const stopped = delivery.status === "INCIDENT" || delivery.status === "CANCELLED";

  return (
    <div className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5">
      <ol aria-label="Progression de la livraison" className="flex gap-1.5">
        {PROGRESS_STEPS.map((step, index) => (
          <li
            key={step.label}
            aria-current={index === current ? "step" : undefined}
            className={cn(
              "h-2 flex-1 rounded-full",
              index > current ? "bg-muted" : stopped ? "bg-destructive/50" : "bg-brand",
            )}
          >
            <span className="sr-only">{step.label}</span>
          </li>
        ))}
      </ol>
      {PROGRESS_STEPS[current] && (
        <div className="mt-3 flex justify-between gap-3 text-sm">
          <p className="font-semibold">{PROGRESS_STEPS[current].label}</p>
          <p className="text-muted-foreground">
            Étape {current + 1} sur {PROGRESS_STEPS.length}
          </p>
        </div>
      )}
    </div>
  );
}