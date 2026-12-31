import { Check } from "lucide-react";
import { GrowBar } from "@/components/shared/motion";
import { cn } from "@/lib/utils";
import { PROGRESS_STEPS, progressIndex } from "../copy";
import type { TrackedDelivery } from "../types";

export function TrackingSteps({ delivery }: { delivery: TrackedDelivery }) {
  const current = progressIndex(delivery);
  const stopped = delivery.status === "INCIDENT" || delivery.status === "CANCELLED";

  return (
    <ol
      aria-label="Progression de la livraison"
      className="grid grid-cols-5 gap-1 rounded-3xl bg-card p-5 ring-1 ring-foreground/10"
    >
      {PROGRESS_STEPS.map((step, index) => {
        const done = index < current || (index === current && delivery.status === "DELIVERED");
        const active = index === current && !done;
        return (
          <li
            key={step.label}
            aria-current={active ? "step" : undefined}
            className="relative flex flex-col items-center gap-2 text-center"
          >
            {index > 0 && (
              <span aria-hidden className="absolute top-3.75 right-1/2 h-0.5 w-full bg-border">
                {index <= current && (
                  <GrowBar axis="x" delay={index * 0.3} className="block h-full bg-brand" />
                )}
              </span>
            )}
            <span
              className={cn(
                "relative z-10 flex size-8 items-center justify-center rounded-full text-xs font-bold",
                done && "bg-brand text-brand-foreground",
                active && !stopped && "bg-brand text-brand-foreground ring-4 ring-brand/30",
                active && stopped && "bg-muted text-muted-foreground ring-4 ring-muted",
                !done && !active && "bg-muted text-muted-foreground",
              )}
            >
              {done ? <Check className="size-4" aria-hidden /> : index + 1}
            </span>
            <span
              className={cn(
                "text-[11px] leading-tight sm:text-xs",
                done || active ? "font-medium text-foreground" : "text-muted-foreground",
              )}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}