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
    <article className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3.5 md:grid-cols-[2fr_1.2fr_9rem_7rem]">
      <div className="min-w-0">
        <p className="truncate font-medium">
          {zoneNames.get(delivery.fromZoneId) ?? "Zone"}{" "}
          <span className="text-muted-foreground">vers</span>{" "}
          {zoneNames.get(delivery.toZoneId) ?? "Zone"}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {delivery.reference}, {formatDateTime(delivery.createdAt)}
        </p>
      </div>
      <p className="order-3 truncate text-sm text-muted-foreground md:order-0">
        {courierName ?? "Sans livreur"}
      </p>
      <div className="order-4 justify-self-end md:order-0 md:justify-self-start">
        <DeliveryStatusBadge status={delivery.status} />
      </div>
      <p className="order-2 text-right font-heading font-bold tabular-nums md:order-0">
        {formatPrice(delivery.price)}
      </p>
    </article>
  );
}