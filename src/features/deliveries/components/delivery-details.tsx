import { Package, Phone, Wallet } from "lucide-react";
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

const CARD = "rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5 sm:p-6";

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
      <section aria-label="Trajet" className={CARD}>
        <ol>
          <li className="flex gap-4">
            <div aria-hidden className="flex flex-col items-center pt-1.5">
              <span className="size-3 rounded-full bg-brand ring-4 ring-brand/20" />
              <span className="mt-2 w-0.5 flex-1 rounded-full bg-border" />
            </div>
            <div className="min-w-0 pb-5">
              <p className="text-xs text-muted-foreground">Collecte, {from}</p>
              <p className="font-medium">{delivery.pickupAddress}</p>
            </div>
          </li>
          <li className="flex gap-4">
            <span aria-hidden className="mt-1.5 size-3 shrink-0 rounded-full bg-foreground" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">Livraison, {to}</p>
              <p className="font-medium">{delivery.dropoffAddress}</p>
              <p className="text-sm text-muted-foreground">{delivery.recipientName}</p>
            </div>
            <a
              href={`tel:${delivery.recipientPhone}`}
              aria-label={`Appeler ${delivery.recipientName} au ${delivery.recipientPhone}`}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-success/10 text-success hover:bg-success/20"
            >
              <Phone className="size-4" aria-hidden />
            </a>
          </li>
        </ol>
        {delivery.instructions && (
          <p className="mt-4 rounded-2xl bg-amber-500/10 p-3 text-sm">{delivery.instructions}</p>
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className={CARD}>
          <Package className="mb-3 size-5 text-muted-foreground" aria-hidden />
          <h2 className="text-xs text-muted-foreground">Colis</h2>
          <p className="font-medium">{delivery.parcelDescription}</p>
          <p className="text-sm text-muted-foreground">
            Taille : {SIZE_LABELS[delivery.parcelSize].toLowerCase()}
          </p>
        </section>

        <section className={CARD}>
          <Wallet className="mb-3 size-5 text-muted-foreground" aria-hidden />
          <h2 className="text-xs text-muted-foreground">Règlement</h2>
          <p className="font-medium">
            {MODE_LABELS[delivery.mode]}, {formatPrice(delivery.price)}
          </p>
          <div className="text-sm text-muted-foreground">
            {economy && delivery.scheduledDate && delivery.slot && (
              <p>
                {formatDay(delivery.scheduledDate)}, {SLOT_LABELS[delivery.slot].toLowerCase()}
              </p>
            )}
            <p>{CASH_PAYER_LABELS[delivery.cashPayer]}</p>
            {delivery.paidAt && <p>Réglée le {formatDateTime(delivery.paidAt)}</p>}
          </div>
        </section>
      </div>
    </div>
  );
}