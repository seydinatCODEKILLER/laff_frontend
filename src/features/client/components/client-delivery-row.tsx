import { ChevronRight, Clock, Store, Zap } from "lucide-react";
import Link from "next/link";
import { GrowBar } from "@/components/shared/motion";
import { DeliveryStatusBadge, formatPrice } from "@/features/deliveries";
import { formatDay, SLOT_LABELS } from "@/features/deliveries/labels";
import { cn } from "@/lib/utils";
import { clientPaths } from "../paths";
import type { ClientDelivery } from "../types";

/** Avancement sur 4 segments ; aucun pour une livraison annulée ou en incident */
const PROGRESS: Partial<Record<ClientDelivery["status"], number>> = {
  NEW: 1,
  PENDING_CONFIRMATION: 1,
  CONFIRMED: 1,
  ASSIGNED: 2,
  PICKED_UP: 3,
  IN_TRANSIT: 3,
  DELIVERED: 4,
};

export function ClientDeliveryRow({ delivery }: { delivery: ClientDelivery }) {
  const economy = delivery.mode === "ECONOMY";
  const ModeIcon = economy ? Clock : Zap;
  const progress = PROGRESS[delivery.status];

  return (
    <Link
      href={clientPaths.detail(delivery.id)}
      className="group block rounded-2xl border border-foreground/10 bg-card p-4 transition-colors outline-none hover:border-brand hover:bg-brand/5 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/15"
        >
          <Store className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{delivery.shop.name}</p>
          <p className="truncate text-sm text-muted-foreground">{delivery.dropoffAddress}</p>
        </div>
        <p className="shrink-0 text-sm font-semibold tabular-nums">{formatPrice(delivery.price)}</p>
      </div>

      {progress && (
        <div aria-hidden className="mt-4 h-1 overflow-hidden rounded-full bg-muted">
          <div style={{ width: `${progress * 25}%` }} className="h-full">
            <GrowBar
              axis="x"
              className={cn(
                "block h-full rounded-full",
                delivery.status === "DELIVERED" ? "bg-success" : "bg-brand",
              )}
            />
          </div>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-3">
        <DeliveryStatusBadge status={delivery.status} />
        <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          <ModeIcon className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">
            {economy && delivery.scheduledDate && delivery.slot
              ? `${formatDay(delivery.scheduledDate)}, ${SLOT_LABELS[delivery.slot].title.toLowerCase()}`
              : "Rapide"}
          </span>
          <ChevronRight
            aria-hidden
            className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </Link>
  );
}
