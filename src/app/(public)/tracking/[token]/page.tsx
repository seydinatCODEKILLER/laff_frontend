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

// Le lien est un secret : pas d'indexation, pas de jeton dans l'en-tête Referer
export const metadata: Metadata = {
  title: "Suivi de livraison",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

// L'état change sans cesse : jamais de copie en cache
export const dynamic = "force-dynamic";

export default async function TrackingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const delivery = await getTrackedDelivery(token);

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
          <SlotEditor token={token} scheduledDate={delivery.scheduledDate} slot={delivery.slot} />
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
