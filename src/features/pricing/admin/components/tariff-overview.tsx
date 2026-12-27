import { CheckCircle2, MapPinned, Tag, TriangleAlert, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AdminZone, Tariff } from "../types";

const pairKey = (a: string, b: string) => [a, b].sort().join(":");

/**
 * Vue d'ensemble de la configuration tarifaire.
 * Un seul bandeau qui répond à « est-ce que tout est prêt ? » d'un coup d'œil :
 * état global, barre de couverture, et trois indicateurs clés en pied.
 */
export function TariffOverview({ zones, tariffs }: { zones: AdminZone[]; tariffs: Tariff[] }) {
  const active = zones.filter((z) => z.isActive);
  const total = (active.length * (active.length + 1)) / 2;
  const byPair = new Map(tariffs.map((t) => [pairKey(t.zoneAId, t.zoneBId), t]));

  let covered = 0;
  for (const [i, row] of active.entries()) {
    for (const col of active.slice(i)) {
      if (byPair.has(pairKey(row.id, col.id))) covered += 1;
    }
  }

  const missing = total - covered;
  const inactive = zones.length - active.length;
  const empty = active.length === 0;
  const ready = missing === 0 && !empty;
  const pct = total > 0 ? Math.round((covered / total) * 100) : 0;

  const tone: "neutral" | "success" | "warning" = empty ? "neutral" : ready ? "success" : "warning";

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-2xl bg-card ring-1 transition-colors",
        tone === "warning" && "ring-amber-300/50 dark:ring-amber-500/30",
        tone === "neutral" && "ring-foreground/10",
        tone === "success" && "ring-foreground/10",
      )}
    >
      {tone !== "neutral" && (
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0",
            tone === "success"
              ? "bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.06),transparent_60%)]"
              : "bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.08),transparent_60%)]",
          )}
        />
      )}

      <div className="relative p-6 sm:p-8">
        {/* En-tête */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl",
                tone === "neutral" && "bg-secondary text-muted-foreground",
                tone === "success" &&
                  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
                tone === "warning" &&
                  "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
              )}
            >
              {tone === "neutral" ? (
                <MapPinned className="size-5" aria-hidden />
              ) : tone === "success" ? (
                <CheckCircle2 className="size-5" aria-hidden />
              ) : (
                <TriangleAlert className="size-5" aria-hidden />
              )}
            </span>
            <div className="min-w-0">
              <h2 className="font-heading text-lg font-bold tracking-tight">
                {empty
                  ? "Configuration à démarrer"
                  : ready
                    ? "Configuration prête"
                    : "Configuration incomplète"}
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {empty
                  ? "Ajoutez au moins une zone active pour commencer à tarifer."
                  : ready
                    ? "Toutes les paires de zones ont un tarif défini."
                    : `${missing} trajet${missing > 1 ? "s" : ""} sur ${total} n'${missing > 1 ? "ont" : "a"} pas encore de tarif.`}
              </p>
            </div>
          </div>
          {!empty && (
            <span
              className={cn(
                "hidden shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold sm:inline-flex",
                ready
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400"
                  : "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-400",
              )}
            >
              {ready ? "Prêt" : "À compléter"}
            </span>
          )}
        </div>

        {/* Barre de couverture */}
        {!empty && (
          <div className="mt-6 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                Couverture tarifaire
              </p>
              <p className="text-sm font-semibold tabular-nums">
                {covered} / {total}
                <span className="ml-1.5 text-muted-foreground">{pct}%</span>
              </p>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-secondary"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Couverture tarifaire"
            >
              <div
                className={cn("h-full rounded-full", ready ? "bg-emerald-500" : "bg-amber-500")}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}

        {/* Indicateurs clés */}
        {zones.length > 0 && (
          <>
            <div className="my-5 h-px bg-foreground/5" />
            <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-3">
              <Stat
                icon={MapPinned}
                label="Zones actives"
                value={active.length}
                hint={
                  inactive > 0 ? `+${inactive} désactivée${inactive > 1 ? "s" : ""}` : undefined
                }
              />
              <Stat icon={Tag} label="Trajets tarifés" value={covered} hint={`sur ${total}`} />
              <Stat
                icon={empty ? MapPinned : ready ? CheckCircle2 : TriangleAlert}
                label="À compléter"
                value={empty ? 0 : missing}
                hint={
                  empty
                    ? "Aucune zone active"
                    : missing === 0
                      ? "Tout est couvert"
                      : "Trajets sans tarif"
                }
                tone={tone === "success" ? "success" : tone === "warning" ? "warning" : "default"}
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
  tone = "default",
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  hint?: string;
  tone?: "default" | "success" | "warning";
}) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          tone === "success" &&
            "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
          tone === "warning" &&
            "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
          tone === "default" && "bg-secondary text-foreground",
        )}
      >
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-xl leading-none font-bold tracking-tight tabular-nums">
            {value}
          </span>
          {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
        </p>
      </div>
    </div>
  );
}
