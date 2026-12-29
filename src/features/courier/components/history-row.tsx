import { ArrowRight } from "lucide-react";
import { formatDateTime } from "@/features/deliveries/labels";
import { cn } from "@/lib/utils";
import { formatPrice } from "../labels";
import type { HistoryItem } from "../types";

export function HistoryRow({ item }: { item: HistoryItem }) {
  const delivered = item.status === "DELIVERED";
  return (
    <article className="relative flex items-center gap-4 overflow-hidden rounded-2xl bg-card p-4 pl-5 ring-1 ring-foreground/10">
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-0 left-0 w-1",
          delivered ? "bg-success" : "bg-muted-foreground/40",
        )}
      />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium">
          {item.fromZone.name}
          <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden />
          {item.toZone.name}
        </p>
        <p className="text-xs text-muted-foreground">
          <span className="font-mono">{item.reference}</span> ·{" "}
          {formatDateTime(item.deliveredAt ?? item.createdAt)}
        </p>
      </div>
      <div className="text-right">
        {delivered ? (
          <>
            <p className="font-heading font-bold">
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
