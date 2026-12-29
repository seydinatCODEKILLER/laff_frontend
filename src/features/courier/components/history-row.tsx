import { Check, X } from "lucide-react";
import { formatDateTime } from "@/features/deliveries/labels";
import { cn } from "@/lib/utils";
import { formatPrice } from "../labels";
import type { HistoryItem } from "../types";

export function HistoryRow({ item }: { item: HistoryItem }) {
  const delivered = item.status === "DELIVERED";
  const Icon = delivered ? Check : X;

  return (
    <article className="flex items-center gap-3 py-4">
      <span
        aria-hidden
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full",
          delivered ? "bg-success/10 text-success" : "bg-muted text-muted-foreground",
        )}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium leading-snug">
          {item.fromZone.name} <span className="text-muted-foreground">vers</span>{" "}
          {item.toZone.name}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {formatDateTime(item.deliveredAt ?? item.createdAt)}
        </p>
        <p className="text-xs text-muted-foreground/70">{item.reference}</p>
      </div>
      <div className="shrink-0 text-right">
        {delivered ? (
          <>
            <p className="font-heading font-bold tabular-nums">
              {item.courierEarning != null ? formatPrice(item.courierEarning) : "—"}
            </p>
            <p className="text-xs text-muted-foreground">sur {formatPrice(item.price)}</p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Annulée</p>
        )}
      </div>
    </article>
  );
}