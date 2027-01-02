import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  DeliveryProgress,
  DeliveryStatusBadge,
  DeliveryTimeline,
  formatPrice,
} from "@/features/deliveries";
import { formatDateTime } from "@/features/deliveries/labels";
import {
  ClientCodeCard,
  ClientDeliveryDetails,
  ClientSlotEditor,
  clientPaths,
  getClientDelivery,
} from "@/features/client";
import { ClientDeliveryHero } from "@/features/client/components/client-delivery-hero";
import { getZoneSlots } from "@/features/pricing/server";
import { DEFAULT_ZONE_SLOTS, formatSlotRange, SLOT_TITLES } from "@/features/pricing/types";

export const metadata: Metadata = { title: "Livraison" };

/** Mêmes règles que le lien de suivi public : le code ne sert qu'à la remise. */
const showsCode = (status: string) =>
  ["ASSIGNED", "PICKED_UP", "IN_TRANSIT", "INCIDENT"].includes(status);

/** Le créneau économique reste modifiable avant l'attribution du livreur. */
const canChangeSlot = (delivery: { mode: string; status: string }) =>
  delivery.mode === "ECONOMY" &&
  ["NEW", "PENDING_CONFIRMATION", "CONFIRMED"].includes(delivery.status);

export default async function ClientDeliveryPage({
  params,
}: {
  params: Promise<{ deliveryId: string }>;
}) {
  const { deliveryId } = await params;
  const delivery = await getClientDelivery(deliveryId);

  const zoneSlots = await getZoneSlots(delivery.toZoneId).catch(() => null);
  const slotOptions = (zoneSlots?.slots ?? DEFAULT_ZONE_SLOTS).map((offer) => ({
    value: offer.slot,
    label: SLOT_TITLES[offer.slot],
    hint: formatSlotRange(offer),
  }));

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <Link
        href={clientPaths.list()}
        className="inline-flex min-h-10 items-center gap-2 rounded-full bg-card px-4 text-sm font-medium shadow-sm shadow-foreground/5 hover:bg-muted"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Mes livraisons
      </Link>

      <ClientDeliveryHero
        title={`Colis de ${delivery.shop.name}`}
        subtitle={`${delivery.reference}, créée le ${formatDateTime(delivery.createdAt)}`}
        price={formatPrice(delivery.price)}
        status={delivery.status}
        badge={<DeliveryStatusBadge status={delivery.status} />}
      />

      <DeliveryProgress delivery={delivery} />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="space-y-4">
          <ClientDeliveryDetails delivery={delivery} />
          <section className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5 sm:p-6">
            <h2 className="mb-5 font-heading text-lg font-bold">Historique</h2>
            <DeliveryTimeline history={delivery.history} />
          </section>
        </div>

        <aside className="order-first space-y-3 lg:sticky lg:top-6 lg:order-last">
          {delivery.deliveryCode && showsCode(delivery.status) && (
            <ClientCodeCard code={delivery.deliveryCode} />
          )}
          {canChangeSlot(delivery) && (
            <ClientSlotEditor
              deliveryId={delivery.id}
              scheduledDate={delivery.scheduledDate}
              slot={delivery.slot}
              slotOptions={slotOptions}
            />
          )}
        </aside>
      </div>
    </div>
  );
}
