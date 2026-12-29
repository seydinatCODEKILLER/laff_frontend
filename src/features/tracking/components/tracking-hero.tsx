import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_COPY } from "../copy";
import type { TrackedDelivery } from "../types";

export function TrackingHero({ delivery }: { delivery: TrackedDelivery }) {
  const copy = STATUS_COPY[delivery.status];
  const problem = delivery.status === "INCIDENT" || delivery.status === "CANCELLED";

  return (
    <section className="relative overflow-hidden rounded-3xl bg-sidebar p-6 text-sidebar-foreground sm:p-8">
      <div
        aria-hidden
        className="absolute inset-0 bg-[repeating-linear-gradient(120deg,transparent_0_40px,rgba(255,255,255,0.04)_40px_41px)]"
      />
      <div className="relative">
        <p className="text-sm text-sidebar-foreground/70">
          Bonjour {delivery.recipientName.split(" ")[0]}
        </p>
        <h1
          className={cn(
            "mt-2 font-heading text-3xl leading-tight font-extrabold tracking-tight font-stretch-94% sm:text-4xl",
            problem && "text-sidebar-primary",
          )}
        >
          {copy.title}
        </h1>
        <p className="mt-3 max-w-md text-sidebar-foreground/75">{copy.detail}</p>

        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-sidebar-foreground/70">
          <span className="font-mono text-sidebar-foreground">{delivery.reference}</span>
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1.5">
            {delivery.fromZone.name}
            <ArrowRight className="size-3.5" aria-hidden />
            {delivery.toZone.name}
          </span>
        </div>
      </div>
    </section>
  );
}
