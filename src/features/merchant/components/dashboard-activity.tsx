import { GrowBar } from "@/components/shared/motion";
import type { ActivityPoint } from "../types";

interface DashboardActivityProps {
  activity: ActivityPoint[];
}

const dayLabel = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  day: "numeric",
  timeZone: "UTC",
});
const label = (date: string) => dayLabel.format(new Date(`${date}T00:00:00Z`));

/** Activité des 7 derniers jours : créées (or) et livrées (vert) par jour. */
export function DashboardActivity({ activity }: DashboardActivityProps) {
  const created = activity.reduce((sum, point) => sum + point.created, 0);
  const delivered = activity.reduce((sum, point) => sum + point.delivered, 0);
  const max = Math.max(1, ...activity.map((point) => Math.max(point.created, point.delivered)));
  const height = (value: number) => (value === 0 ? "0%" : `max(${(value / max) * 100}%, 3px)`);

  return (
    <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="font-heading text-lg font-bold font-stretch-94%">
          Activité, 7 derniers jours
        </h2>
        <p className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-sm bg-brand" />
            {created} créées
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-sm bg-success" />
            {delivered} livrées
          </span>
        </p>
      </div>

      <div
        role="img"
        aria-label={`Sur les 7 derniers jours : ${created} livraisons créées et ${delivered} livrées. Maximum : ${max} par jour.`}
        className="relative mt-5 h-44 border-b"
      >
        <span aria-hidden className="absolute -top-2.5 left-0 text-xs text-muted-foreground">
          {max}
        </span>
        <span aria-hidden className="absolute top-0 right-0 left-0 border-t border-dashed" />
        <div className="absolute inset-x-0 top-0 bottom-0 flex items-end gap-1.5 pt-0.5">
          {activity.map((point, index) => (
            <div
              key={point.date}
              title={`${label(point.date)} : ${point.created} créées, ${point.delivered} livrées`}
              className="flex h-full min-w-0 flex-1 items-end justify-center gap-px rounded-t-md hover:bg-muted/50"
            >
              <GrowBar
                axis="y"
                delay={index * 0.05}
                className="w-1/2 max-w-3 rounded-t-sm bg-brand"
                style={{ height: height(point.created) }}
              />
              <GrowBar
                axis="y"
                delay={index * 0.05}
                className="w-1/2 max-w-3 rounded-t-sm bg-success"
                style={{ height: height(point.delivered) }}
              />
            </div>
          ))}
        </div>
      </div>
      <div aria-hidden className="mt-2 flex justify-between text-xs text-muted-foreground">
        {activity.map((point) => (
          <span key={point.date} className="flex-1 text-center first:text-left last:text-right">
            {label(point.date)}
          </span>
        ))}
      </div>
    </section>
  );
}
