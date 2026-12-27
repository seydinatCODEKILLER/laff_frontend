// src/features/deliveries/admin/components/delivery-row.tsx
import { ArrowRight, Clock, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { assignableFrom } from "../assignable";
import { AssignButton } from "./assign-button";
import { formatDateTime, formatDay, formatPrice, SLOT_LABELS } from "../../labels";
import { Delivery } from "../../types";
import { DeliveryStatusBadge } from "../../components/delivery-status-badge";

export function AdminDeliveryRow({
  delivery,
  zoneNames,
}: {
  delivery: Delivery;
  zoneNames: Map<string, string>;
}) {
  const economy = delivery.mode === "ECONOMY";
  const from = zoneNames.get(delivery.fromZoneId) ?? "Zone";
  const to = zoneNames.get(delivery.toZoneId) ?? "Zone";
  const waitsUntil = assignableFrom(delivery);
  const isConfirmed = delivery.status === "CONFIRMED";
  const urgent = isConfirmed && !waitsUntil;

  const modeLabel =
    economy && delivery.scheduledDate && delivery.slot
      ? `Économique · ${formatDay(delivery.scheduledDate)}, ${SLOT_LABELS[delivery.slot].title.toLowerCase()}`
      : economy
        ? "Économique"
        : "Rapide";

  return (
    <article
      className={cn(
        "group relative flex flex-col gap-4 rounded-2xl bg-card p-4 ring-1 transition-all sm:flex-row sm:items-center sm:gap-5 sm:p-5",
        urgent
          ? "ring-brand/40 hover:ring-brand/60 hover:shadow-md hover:shadow-brand/5"
          : "ring-foreground/10 hover:ring-foreground/20 hover:shadow-sm",
      )}
    >
      {urgent && (
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-0 h-10 w-1 -translate-y-1/2 rounded-r-full bg-brand"
        />
      )}

      {/* Bloc principal */}
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground">
            {delivery.reference}
          </span>
          <span className="text-muted-foreground">{formatDateTime(delivery.createdAt)}</span>
          <span className="text-muted-foreground/40" aria-hidden>
            ·
          </span>
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <span className="font-medium text-foreground">{from}</span>
            <ArrowRight className="size-3 text-muted-foreground/60" aria-hidden />
            <span className="font-medium text-foreground">{to}</span>
          </span>
        </div>

        <p className="truncate text-[15px] font-medium">
          {delivery.recipientName}
          <span className="font-normal text-muted-foreground"> · {delivery.recipientPhone}</span>
        </p>
        <p className="truncate text-sm text-muted-foreground">{delivery.dropoffAddress}</p>

        <p className="inline-flex items-center gap-1.5 text-xs">
          {economy ? (
            <>
              <Clock className="size-3.5 text-muted-foreground" aria-hidden />
              <span className="text-muted-foreground">{modeLabel}</span>
            </>
          ) : (
            <>
              <Zap className="size-3.5 text-brand" aria-hidden />
              <span className="font-medium text-foreground">{modeLabel}</span>
            </>
          )}
        </p>
      </div>

      {/* Prix + statut */}
      <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-2">
        <p className="font-heading text-xl font-bold tracking-tight tabular-nums">
          {formatPrice(delivery.price)}
        </p>
        <DeliveryStatusBadge status={delivery.status} />
      </div>

      {/* Action */}
      {isConfirmed && (
        <div className="sm:w-40 sm:shrink-0">
          {waitsUntil ? (
            <div className="inline-flex w-full items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground sm:justify-end">
              <Clock className="size-3.5 shrink-0" aria-hidden />
              <span>
                Attribuable le{" "}
                <strong className="font-medium text-foreground">{formatDay(waitsUntil)}</strong>
              </span>
            </div>
          ) : (
            <AssignButton deliveryId={delivery.id} reference={delivery.reference} zoneName={from} />
          )}
        </div>
      )}
    </article>
  );
}