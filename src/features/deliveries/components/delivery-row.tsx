import { ChevronRight, Clock, Zap } from "lucide-react";
import Link from "next/link";
import { formatDateTime, formatDay, formatPrice, SLOT_LABELS } from "../labels";
import { deliveryPaths } from "../paths";
import type { Delivery } from "../types";
import { DeliveryStatusBadge } from "./delivery-status-badge";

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
  const ModeIcon = economy ? Clock : Zap;

  return (
    <Link
      href={deliveryPaths.detail(delivery.shopId, delivery.id)}
      className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-4 transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-5 md:grid-cols-[1.4fr_1fr_11rem_8rem_1rem]"
    >
      <div className="min-w-0">
        <p className="truncate font-semibold">{delivery.recipientName}</p>
        <p className="truncate text-sm text-muted-foreground">{delivery.dropoffAddress}</p>
        <p className="truncate text-xs text-muted-foreground">
          {delivery.reference}, {formatDateTime(delivery.createdAt)}
        </p>
      </div>
      <div className="order-3 min-w-0 text-sm text-muted-foreground md:order-0">
        <p className="truncate">
          {from} vers {to}
        </p>
        <p className="flex items-center gap-1.5 text-xs">
          <ModeIcon className="size-3.5 shrink-0" aria-hidden />
          {economy && delivery.scheduledDate && delivery.slot
            ? `${formatDay(delivery.scheduledDate)}, ${SLOT_LABELS[delivery.slot].title.toLowerCase()}`
            : "Rapide"}
        </p>
      </div>
      <div className="order-4 justify-self-end md:order-0 md:justify-self-start">
        <DeliveryStatusBadge status={delivery.status} />
      </div>
      <p className="order-2 text-right font-heading font-bold tabular-nums md:order-0">
        {formatPrice(delivery.price)}
      </p>
      <ChevronRight
        aria-hidden
        className="hidden size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 md:block"
      />
    </Link>
  );
}
