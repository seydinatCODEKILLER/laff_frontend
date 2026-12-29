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
      <header className="mx-auto flex max-w-xl items-center justify-between px-4 py-5">
        <Brand />
        <span className="text-sm text-muted-foreground">Suivi de livraison</span>
      </header>

      <main className="mx-auto max-w-xl space-y-4 px-4 pb-12">
        <TrackingHero delivery={delivery} />
        <TrackingSteps delivery={delivery} />
        {delivery.deliveryCode && showsCode(delivery.status) && (
          <DeliveryCodeCard code={delivery.deliveryCode} />
        )}
        {canChangeSlot(delivery) && (
          <SlotEditor token={token} scheduledDate={delivery.scheduledDate} slot={delivery.slot} />
        )}
        <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <h2 className="font-heading text-lg font-bold font-stretch-94%">
            Adresse de livraison
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{delivery.dropoffAddress}</p>
        </section>
        <TrackingTimeline history={delivery.history} />
      </main>
    </div>
  );
}