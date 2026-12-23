import { Flag, MapPin, Package, Phone, Wallet } from "lucide-react";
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

function Stop({
  icon: Icon,
  tone,
  label,
  connector,
  children,
}: {
  icon: LucideIcon;
  tone: "brand" | "ink";
  label: string;
  connector?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li className="relative flex gap-4">
      {connector && (
        <span
          aria-hidden="true"
          className="absolute top-7 -bottom-7 left-3.25 border-l-2 border-dashed border-brand/70"
        />
      )}
      <span
        aria-hidden="true"
        className={cn(
          "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full",
          tone === "brand"
            ? "bg-brand text-brand-foreground"
            : "bg-primary text-primary-foreground",
        )}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 space-y-0.5">
        <p className="text-sm text-muted-foreground">{label}</p>
        {children}
      </div>
    </li>
  );
}

function InfoCard({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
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
    <div className="space-y-4">
      <section
        aria-label="Trajet"
        className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6"
      >
        <ol className="space-y-7">
          <Stop icon={MapPin} tone="brand" label={`Collecte · ${from}`} connector>
            <p className="font-medium">{delivery.pickupAddress}</p>
          </Stop>
          <Stop icon={Flag} tone="ink" label={`Livraison · ${to}`}>
            <p className="font-medium">{delivery.recipientName}</p>
            <p>{delivery.dropoffAddress}</p>
            <a
              href={`tel:${delivery.recipientPhone}`}
              className="inline-flex items-center gap-1.5 pt-1 text-sm text-muted-foreground underline-offset-4 hover:underline"
            >
              <Phone className="size-3.5" aria-hidden />
              {delivery.recipientPhone}
            </a>
            {delivery.instructions && (
              <p className="mt-3 rounded-lg bg-brand/10 p-2.5 text-sm">{delivery.instructions}</p>
            )}
          </Stop>
        </ol>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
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
              {formatDay(delivery.scheduledDate)}, {SLOT_LABELS[delivery.slot].title.toLowerCase()}{" "}
              ({SLOT_LABELS[delivery.slot].range})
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
    </div>
  );
}
