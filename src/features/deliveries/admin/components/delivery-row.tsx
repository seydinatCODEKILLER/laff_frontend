import { ArrowRight, Clock, Lock, MapPin, Zap } from "lucide-react";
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

  const modeLabel = !economy
    ? "Rapide"
    : delivery.scheduledDate && delivery.slot
      ? `Économique · ${formatDay(delivery.scheduledDate)}, ${SLOT_LABELS[delivery.slot].title.toLowerCase()}`
      : "Économique";
  const ModeIcon = economy ? Clock : Zap;

  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl bg-card ring-1 transition-shadow md:flex-row",
        urgent
          ? "ring-brand/30 hover:shadow-lg hover:shadow-brand/10"
          : "ring-foreground/10 hover:shadow-md",
      )}
    >
      {/* Informations */}
      <div className="min-w-0 flex-1 space-y-3 p-4 md:p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] font-medium">
            {delivery.reference}
          </span>
          <DeliveryStatusBadge status={delivery.status} />
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium",
              economy ? "bg-muted text-muted-foreground" : "bg-brand/10 text-brand",
            )}
          >
            <ModeIcon className="size-3" aria-hidden />
            {modeLabel}
          </span>
          <span className="ml-auto text-muted-foreground">
            {formatDateTime(delivery.createdAt)}
          </span>
        </div>

        <div className="flex items-center gap-2 font-heading text-base font-semibold">
          <span className="truncate">{from}</span>
          <ArrowRight className="size-4 shrink-0 text-brand" aria-hidden />
          <span className="sr-only">vers</span>
          <span className="truncate">{to}</span>
        </div>

        <div className="space-y-1 text-sm">
          <p className="truncate font-medium">
            {delivery.recipientName}
            <span className="font-normal text-muted-foreground"> · {delivery.recipientPhone}</span>
          </p>
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{delivery.dropoffAddress}</span>
          </p>
        </div>
      </div>

      {/* Prix + action */}
      <div
        className={cn(
          "flex shrink-0 items-center justify-between gap-4 border-t p-4 md:w-52 md:flex-col md:items-stretch md:justify-center md:border-t-0 md:border-l md:p-5",
          urgent ? "bg-brand/5" : "bg-muted/30",
        )}
      >
        <p className="font-heading text-xl font-bold tracking-tight tabular-nums md:text-center">
          {formatPrice(delivery.price)}
        </p>

        {isConfirmed && (
          <div className="w-40 md:w-full">
            {waitsUntil ? (
              <div className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed px-3 py-1.5 text-xs text-muted-foreground">
                <Lock className="size-3.5 shrink-0" aria-hidden />
                <span>
                  Attribuable le{" "}
                  <strong className="font-medium text-foreground">{formatDay(waitsUntil)}</strong>
                </span>
              </div>
            ) : (
              <AssignButton
                deliveryId={delivery.id}
                reference={delivery.reference}
                zoneName={from}
              />
            )}
          </div>
        )}
      </div>
    </article>
  );
}