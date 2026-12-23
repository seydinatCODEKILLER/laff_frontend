import { ArrowRight, MapPin, Package, Phone, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CASH_PAYER_LABELS,
  formatDateTime,
  formatDay,
  formatPrice,
  MODE_LABELS,
  SIZE_LABELS,
  SLOT_LABELS,
} from "../labels";
import type { DeliveryDetail } from "../types";

function InfoCard({
  icon: Icon,
  title,
  children,
  className,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-2xl bg-card p-5 ring-1 ring-foreground/10", className)}>
      <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Icon className="size-4" aria-hidden />
        {title}
      </h2>
      <div className="space-y-1 text-sm">{children}</div>
    </section>
  );
}

export function DeliveryDetails({
  delivery,
  zoneNames,
}: {
  delivery: DeliveryDetail;
  zoneNames: Map<string, string>;
}) {
  const from = zoneNames.get(delivery.fromZoneId) ?? "Zone";
  const to = zoneNames.get(delivery.toZoneId) ?? "Zone";
  const economy = delivery.mode === "ECONOMY";

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <InfoCard icon={MapPin} title="Collecte">
        <p className="font-medium">{delivery.pickupAddress}</p>
        <p className="text-muted-foreground">{from}</p>
      </InfoCard>

      <InfoCard icon={Phone} title="Destinataire">
        <p className="font-medium">{delivery.recipientName}</p>
        <a
          href={`tel:${delivery.recipientPhone}`}
          className="text-muted-foreground underline-offset-4 hover:underline"
        >
          {delivery.recipientPhone}
        </a>
        <p>{delivery.dropoffAddress}</p>
        <p className="flex items-center gap-1.5 text-muted-foreground">
          {from}
          <ArrowRight className="size-3.5" aria-hidden />
          {to}
        </p>
        {delivery.instructions && (
          <p className="mt-2 rounded-lg bg-muted/60 p-2.5 text-muted-foreground">
            {delivery.instructions}
          </p>
        )}
      </InfoCard>

      <InfoCard icon={Package} title="Colis">
        <p className="font-medium">{delivery.parcelDescription}</p>
        <p className="text-muted-foreground">
          Taille : {SIZE_LABELS[delivery.parcelSize].toLowerCase()}
        </p>
      </InfoCard>

      <InfoCard icon={Wallet} title="Livraison et règlement">
        <p className="font-medium">
          {MODE_LABELS[delivery.mode]} · {formatPrice(delivery.price)}
        </p>
        {economy && delivery.scheduledDate && delivery.slot && (
          <p className="text-muted-foreground">
            {formatDay(delivery.scheduledDate)}, {SLOT_LABELS[delivery.slot].title.toLowerCase()} (
            {SLOT_LABELS[delivery.slot].range})
          </p>
        )}
        <p className="text-muted-foreground">
          Règlement par : {CASH_PAYER_LABELS[delivery.cashPayer].toLowerCase()}
        </p>
        {delivery.paidAt && (
          <p className="text-muted-foreground">Réglée le {formatDateTime(delivery.paidAt)}</p>
        )}
      </InfoCard>
    </div>
  );
}
