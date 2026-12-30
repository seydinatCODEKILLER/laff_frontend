import { ArrowRight, Store } from "lucide-react";
import Link from "next/link";
import { DeliveryStatusBadge, formatPrice } from "@/features/deliveries";
import { formatDateTime } from "@/features/deliveries/labels";
import { deliveryPaths } from "@/features/deliveries/paths";
import type { RecentDelivery } from "../types";

interface DashboardRecentProps {
  recent: RecentDelivery[];
  zoneNames: Map<string, string>;
}

/** Les livraisons les plus récentes, toutes boutiques confondues. */
export function DashboardRecent({ recent, zoneNames }: DashboardRecentProps) {
  return (
    <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-heading text-lg font-bold font-stretch-94%">Dernières livraisons</h2>
        <Link
          href={deliveryPaths.list()}
          className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-brand outline-none hover:underline focus-visible:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          Tout voir
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>

      <ul className="mt-4 divide-y divide-foreground/5">
        {recent.map(({ delivery, shopName }) => {
          const from = zoneNames.get(delivery.fromZoneId) ?? "Zone";
          const to = zoneNames.get(delivery.toZoneId) ?? "Zone";
          return (
            <li key={delivery.id}>
              <Link
                href={deliveryPaths.detail(delivery.shopId, delivery.id)}
                className="group flex flex-col gap-2 border-l-2 border-transparent p-3 transition-colors outline-none hover:border-brand hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:gap-5"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-mono font-medium text-foreground">
                      {delivery.reference}
                    </span>
                    <span aria-hidden>•</span>
                    {formatDateTime(delivery.createdAt)}
                    <span
                      className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 font-medium"
                      title={`Boutique : ${shopName}`}
                    >
                      <Store className="size-3" aria-hidden />
                      {shopName}
                    </span>
                  </p>
                  <p className="truncate text-sm font-medium">
                    {delivery.recipientName}
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      · {from} → {to}
                    </span>
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center">
                  <p className="font-heading text-base font-bold tabular-nums">
                    {formatPrice(delivery.price)}
                  </p>
                  <DeliveryStatusBadge status={delivery.status} />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}