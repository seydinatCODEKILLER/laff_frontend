import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  DeliveryActions,
  DeliveryDetails,
  DeliveryStatusBadge,
  DeliveryTimeline,
  TrackingLink,
  deliveryPaths,
  formatPrice,
  DeliveryProgress,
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
    <div className="mx-auto max-w-5xl">
      <Link
        href={deliveryPaths.list(shopId)}
        className="mb-4 -ml-1 inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Livraisons
      </Link>

      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-sm text-muted-foreground">{delivery.reference}</p>
          <h1 className="truncate font-heading text-3xl font-extrabold tracking-tight font-stretch-94%">
            {delivery.recipientName}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Créée le {formatDateTime(delivery.createdAt)}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <DeliveryStatusBadge status={delivery.status} />
          <p className="font-heading text-2xl font-bold">{formatPrice(delivery.price)}</p>
        </div>
      </header>

      <div className="mb-6">
        <DeliveryProgress delivery={delivery} />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <DeliveryDetails delivery={delivery} zoneNames={zoneNames} />
          <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
            <h2 className="mb-5 font-medium">Historique</h2>
            <DeliveryTimeline history={delivery.history} />
          </section>
        </div>

        <aside className="order-first space-y-4 lg:sticky lg:top-8 lg:order-last">
          <DeliveryActions
            shopId={shopId}
            deliveryId={delivery.id}
            reference={delivery.reference}
            status={delivery.status}
          />
          {showCode && (
            <section className="rounded-2xl bg-[#0f1b2d] p-5 text-center text-white">
              <h2 className="text-sm font-medium text-white/70">Code de livraison</h2>
              <p className="my-3 font-mono text-4xl font-bold tracking-[0.4em] text-[#ffc400]">
                {delivery.deliveryCode}
              </p>
              <p className="text-xs text-white/60">
                Le destinataire donne ce code au livreur à la réception du colis.
              </p>
            </section>
          )}
          {delivery.trackingToken && <TrackingLink token={delivery.trackingToken} />}
        </aside>
      </div>
    </div>
  );
}
