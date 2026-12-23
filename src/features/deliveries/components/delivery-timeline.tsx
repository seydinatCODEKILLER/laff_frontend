import { cn } from "@/lib/utils";
import { formatDateTime, STATUS_LABELS } from "../labels";
import type { DeliveryHistoryEntry } from "../types";

export function DeliveryTimeline({ history }: { history: DeliveryHistoryEntry[] }) {
  return (
    <ol className="space-y-5">
      {history.map((entry, index) => {
        const last = index === history.length - 1;
        return (
          <li key={entry.id} className="relative flex gap-4">
            {!last && (
              <span
                aria-hidden
                className="absolute top-6 -bottom-5 left-2.75 border-l-2 border-dashed border-brand/70"
              />
            )}
            <span
              aria-hidden
              className={cn(
                "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full",
                last ? "bg-brand" : "bg-muted",
              )}
            >
              <span
                className={cn(
                  "size-2 rounded-full",
                  last ? "bg-brand-foreground" : "bg-muted-foreground/50",
                )}
              />
            </span>
            <div className="min-w-0">
              <p className={cn("text-sm", last ? "font-semibold" : "font-medium")}>
                {entry.status === "NEW" ? "Livraison créée" : STATUS_LABELS[entry.status]}
              </p>
              <p className="text-xs text-muted-foreground">{formatDateTime(entry.createdAt)}</p>
              {entry.note && <p className="mt-1 text-sm text-muted-foreground">{entry.note}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
