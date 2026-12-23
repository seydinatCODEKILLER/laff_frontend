import { ArrowRight, Clock, Zap } from "lucide-react";
import Link from "next/link";
import { formatDateTime, formatDay, formatPrice, SLOT_LABELS } from "../labels";
import { deliveryPaths } from "../paths";
import type { Delivery, DeliveryStatus } from "../types";
import { DeliveryStatusBadge } from "./delivery-status-badge";
import { cn } from "cn";

const RAIL: Record<DeliveryStatus, string> = {
  NEW: "bg-foreground/25",
  PENDING_CONFIRMATION: "bg-foreground/25",
  CONFIRMED: "bg-brand",
  ASSIGNED: "bg-brand",
  PICKED_UP: "bg-brand",
  IN_TRANSIT: "bg-brand",
  DELIVERED: "bg-success",
  CANCELLED: "bg-muted-foreground/30",
  INCIDENT: "bg-destructive",
};

export function DeliveryRow({
  delivery,
  zoneNames,
}: {
  delivery: Delivery;
  zoneNames: Map<string, string>;
}) {
  const economy = delivery.mode === "ECONOMY";
  const from = zoneNames.get(delivery.fromZoneId) ?? "Zone";
  const to = zoneNames.get(delivery.toZoneId) ?? "Zone";

  return (
    <Link
      href={deliveryPaths.detail(delivery.shopId, delivery.id)}
      className="group flex flex-col gap-3 rounded-2xl bg-card relative overflow-hidden p-4 ring-1 ring-foreground/10 transition-all outline-none hover:-translate-y-0.5 hover:shadow-md hover:ring-brand focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:gap-5 sm:p-5"
    >
      <span aria-hidden="true" className={cn("absolute inset-y-0 left-0 w-1", RAIL[delivery.status])} />
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-mono font-medium text-foreground">{delivery.reference}</span>
          <span aria-hidden>•</span>
          {formatDateTime(delivery.createdAt)}
        </p>
        <p className="truncate font-medium">
          {delivery.recipientName}
          <span className="font-normal text-muted-foreground"> · {delivery.recipientPhone}</span>
        </p>
        <p className="truncate text-sm text-muted-foreground">{delivery.dropoffAddress}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            {from}
            <ArrowRight className="size-3" aria-hidden />
            {to}
          </span>
          <span className="inline-flex items-center gap-1">
            {economy ? (
              <Clock className="size-3" aria-hidden />
            ) : (
              <Zap className="size-3" aria-hidden />
            )}
            {economy && delivery.scheduledDate && delivery.slot
              ? `Économique · ${formatDay(delivery.scheduledDate)}, ${SLOT_LABELS[delivery.slot].title.toLowerCase()}`
              : "Rapide"}
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center">
        <p className="font-heading text-lg font-bold">{formatPrice(delivery.price)}</p>
        <DeliveryStatusBadge status={delivery.status} />
      </div>
    </Link>
  );
}
