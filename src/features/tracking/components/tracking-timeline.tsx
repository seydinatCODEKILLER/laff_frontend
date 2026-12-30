import { cn } from "@/lib/utils";
import { HISTORY_LABELS, formatTrackingTime } from "../copy";
import type { TrackedDelivery } from "../types";

export function TrackingTimeline({ history }: { history: TrackedDelivery["history"] }) {
  const entries = [...history].reverse();

  return (
    <section className="rounded-3xl bg-card p-5 ring-1 ring-foreground/10">
      <h2 className="font-heading text-lg font-bold font-stretch-94%">Historique</h2>
      <ol className="mt-4 space-y-4">
        {entries.map((entry, index) => (
          <li key={`${entry.status}-${entry.createdAt}`} className="relative flex gap-3">
            {index < entries.length - 1 && (
              <span aria-hidden className="absolute top-5 -bottom-5 left-1 w-0.5 bg-border" />
            )}
            <span
              aria-hidden
              className={cn(
                "relative mt-1.5 size-2.5 shrink-0 rounded-full",
                index === 0 ? "bg-brand ring-4 ring-brand/25" : "bg-border",
              )}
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
    </section>
  );
}