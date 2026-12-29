import { ArrowRight } from "lucide-react";
import { DeliveryStatusBadge } from "@/features/deliveries/components/delivery-status-badge";
import { formatDateTime, formatPrice } from "@/features/deliveries/labels";
import type { Delivery } from "@/features/deliveries/types";

export function CompanyDeliveryRow({
  delivery,
  zoneNames,
  courierName,
}: {
  delivery: Delivery;
  zoneNames: Map<string, string>;
  courierName: string | null;
}) {
  return (
    <article className="flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium">
          {zoneNames.get(delivery.fromZoneId) ?? "Zone"}
          <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden />
          {zoneNames.get(delivery.toZoneId) ?? "Zone"}
        </p>
        <p className="text-xs text-muted-foreground">
          <span className="font-mono">{delivery.reference}</span> ·{" "}
          {formatDateTime(delivery.createdAt)}
          {courierName && <> · {courierName}</>}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1.5">
        <p className="font-heading font-bold">{formatPrice(delivery.price)}</p>
        <DeliveryStatusBadge status={delivery.status} />
      </div>
    </article>
  );
}
