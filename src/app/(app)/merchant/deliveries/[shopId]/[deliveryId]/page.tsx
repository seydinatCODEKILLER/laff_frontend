import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  DeliveryActions,
  DeliveryDetails,
  DeliveryProgress,
  DeliveryStatusBadge,
  DeliveryTimeline,
  TrackingLink,
  deliveryPaths,
  formatPrice,
} from "@/features/deliveries";
import { formatDateTime } from "@/features/deliveries/labels";
import { getDelivery } from "@/features/deliveries/server";
import { getZones } from "@/features/pricing/server";

export const metadata: Metadata = { title: "Livraison" };

export default async function DeliveryPage({
  params,
}: {
  params: Promise<{ shopId: string; deliveryId: string }>;
}) {
  const { shopId, deliveryId } = await params;
  const [delivery, zones] = await Promise.all([getDelivery(shopId, deliveryId), getZones()]);
  const zoneNames = new Map(zones.map((zone) => [zone.id, zone.name]));
  const showCode = delivery.deliveryCode && !["DELIVERED", "CANCELLED"].includes(delivery.status);

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <Link
        href={deliveryPaths.list(shopId)}
        className="inline-flex min-h-10 items-center gap-2 rounded-full bg-card px-4 text-sm font-medium shadow-sm shadow-foreground/5 hover:bg-muted"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Livraisons
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <DeliveryStatusBadge status={delivery.status} />
          <h1 className="mt-2 truncate font-heading text-3xl font-bold">{delivery.recipientName}</h1>
          <p className="text-sm text-muted-foreground">
            {delivery.reference}, créée le {formatDateTime(delivery.createdAt)}
          </p>
        </div>
        <p className="font-heading text-3xl font-bold tabular-nums">{formatPrice(delivery.price)}</p>
      </header>

      <DeliveryProgress delivery={delivery} />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="space-y-4">
          <DeliveryDetails delivery={delivery} zoneNames={zoneNames} />
          <section className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5 sm:p-6">
            <h2 className="mb-5 font-heading text-lg font-bold">Historique</h2>
            <DeliveryTimeline history={delivery.history} />
          </section>
        </div>

        <aside className="order-first space-y-3 lg:sticky lg:top-6 lg:order-last">
          {showCode && (
            <section className="rounded-3xl bg-sidebar p-5 text-center text-sidebar-foreground">
              <h2 className="text-sm text-sidebar-foreground/70">Code de livraison</h2>
              <p className="my-2 font-mono text-4xl font-bold tracking-[0.35em] text-brand">
                {delivery.deliveryCode}
              </p>
              <p className="text-xs text-sidebar-foreground/60">
                Le destinataire donne ce code au livreur à la réception du colis.
              </p>
            </section>
          )}
          <DeliveryActions
            shopId={shopId}
            deliveryId={delivery.id}
            reference={delivery.reference}
            status={delivery.status}
          />
          {delivery.trackingToken && <TrackingLink token={delivery.trackingToken} />}
        </aside>
      </div>
    </div>
  );
}