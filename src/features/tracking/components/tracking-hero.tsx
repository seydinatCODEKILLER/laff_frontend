import { Check, Package, TriangleAlert, Truck, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_COPY } from "../copy";
import type { TrackedDelivery } from "../types";

export function TrackingHero({ delivery }: { delivery: TrackedDelivery }) {
  const { status } = delivery;
  const copy = STATUS_COPY[status];
  const Icon =
    status === "DELIVERED"
      ? Check
      : status === "CANCELLED"
        ? X
        : status === "INCIDENT"
          ? TriangleAlert
          : status === "IN_TRANSIT"
            ? Truck
            : Package;
  const tone =
    status === "DELIVERED"
      ? "bg-success/15 text-success"
      : status === "INCIDENT" || status === "CANCELLED"
        ? "bg-destructive/10 text-destructive"
        : "bg-brand/20 text-foreground";

  return (
    <section className="rounded-[2rem] bg-card px-6 py-8 text-center shadow-xl shadow-foreground/5">
      <span
        aria-hidden
        className={cn("mx-auto flex size-20 items-center justify-center rounded-full", tone)}
      >
        <Icon className="size-9" />
      </span>
      <p className="mt-5 text-sm text-muted-foreground">
        Bonjour {delivery.recipientName.split(" ")[0]}
      </p>
      <h1 className="mt-1 font-heading text-2xl font-bold leading-tight">{copy.title}</h1>
      <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">{copy.detail}</p>
      <p className="mt-5 text-sm font-medium">
        {delivery.fromZone.name} <span className="text-muted-foreground">vers</span>{" "}
        {delivery.toZone.name}
      </p>
      <p className="text-xs text-muted-foreground">{delivery.reference}</p>
    </section>
  );
}