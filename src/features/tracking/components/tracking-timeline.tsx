import { ChevronDown } from "lucide-react";
import { HISTORY_LABELS, formatTrackingTime } from "../copy";
import type { TrackedDelivery } from "../types";

export function TrackingTimeline({ history }: { history: TrackedDelivery["history"] }) {
  const entries = [...history].reverse();

  return (
    <details className="group rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5">
      <summary className="flex cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
        Historique
        <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <ol className="mt-4 space-y-4">
        {entries.map((entry, index) => (
          <li key={`${entry.status}-${entry.createdAt}`} className="flex gap-3">
            <span
              aria-hidden
              className={`mt-1.5 size-2.5 shrink-0 rounded-full ${index === 0 ? "bg-brand ring-4 ring-brand/25" : "bg-border"}`}
            />
            <div>
              <p className={index === 0 ? "font-medium" : "text-muted-foreground"}>
                {HISTORY_LABELS[entry.status]}
              </p>
              <p className="text-xs text-muted-foreground">{formatTrackingTime(entry.createdAt)}</p>
            </div>
          </li>
        ))}
      </ol>
    </details>
  );
}
