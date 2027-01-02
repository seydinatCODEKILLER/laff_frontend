import { MapPin } from "lucide-react";
import type { Metadata } from "next";
import { Brand } from "@/components/layout/brand";
import { DeliveryCodeCard } from "@/features/tracking/components/delivery-code-card";
import { SlotEditor } from "@/features/tracking/components/slot-editor";
import { TrackingHero } from "@/features/tracking/components/tracking-hero";
import { TrackingSteps } from "@/features/tracking/components/tracking-steps";
import { TrackingTimeline } from "@/features/tracking/components/tracking-timeline";
import { canChangeSlot, showsCode } from "@/features/tracking/copy";
import { getTrackedDelivery } from "@/features/tracking/server";
import { getZoneSlots } from "@/features/pricing/server";
import { DEFAULT_ZONE_SLOTS, SLOT_TITLES, formatSlotRange } from "@/features/pricing/types";

export const metadata: Metadata = {
  title: "Suivi de livraison",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export const dynamic = "force-dynamic";

export default async function TrackingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const delivery = await getTrackedDelivery(token);

  const zoneSlots = await getZoneSlots(delivery.toZoneId).catch(() => null);
  const slotOptions = (zoneSlots?.slots ?? DEFAULT_ZONE_SLOTS).map((offer) => ({
    value: offer.slot,
    label: SLOT_TITLES[offer.slot],
    hint: formatSlotRange(offer),
  }));

  return (
    <div className="min-h-dvh bg-background">
      <header className="mx-auto flex max-w-md items-center justify-between px-4 py-4">
        <Brand />
        <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">Suivi</span>
      </header>

      <main className="mx-auto max-w-md space-y-3 px-4 pb-12">
        <TrackingHero delivery={delivery} />
        <TrackingSteps delivery={delivery} />
        {delivery.deliveryCode && showsCode(delivery.status) && (
          <DeliveryCodeCard code={delivery.deliveryCode} />
        )}
        {canChangeSlot(delivery) && (
          <SlotEditor
            token={token}
            scheduledDate={delivery.scheduledDate}
            slot={delivery.slot}
            slotOptions={slotOptions}
          />
        )}
        <section className="flex gap-3 rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
            <MapPin className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="text-xs text-muted-foreground">Adresse de livraison</h2>
            <p className="font-medium">{delivery.dropoffAddress}</p>
          </div>
        </section>
        <TrackingTimeline history={delivery.history} />
      </main>
    </div>
  );
}
