import { HISTORY_LABELS, formatTrackingTime } from "../copy";
import type { TrackedDelivery } from "../types";

export function TrackingTimeline({ history }: { history: TrackedDelivery["history"] }) {
  const entries = [...history].reverse();

  return (
    <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
      <h2 className="font-heading text-lg font-bold font-stretch-94%">Historique</h2>
      <ol className="mt-4 space-y-4">
        {entries.map((entry, index) => (
          <li key={`${entry.status}-${entry.createdAt}`} className="flex gap-3">
            <span
              aria-hidden
              className={
                index === 0
                  ? "mt-1.5 size-2.5 shrink-0 rounded-full bg-brand ring-4 ring-brand/25"
                  : "mt-1.5 size-2.5 shrink-0 rounded-full bg-border"
              }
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
