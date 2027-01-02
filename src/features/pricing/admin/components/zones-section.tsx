"use client";

import { CalendarClock, MapPin, MapPinned, Pencil, Plus, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { useUpdateZone } from "../queries";
import type { AdminZone } from "../types";
import { ZoneDialog } from "./zone-dialog";
import { ZoneSlotsDialog } from "./zone-slots-dialog";
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "framer-motion";
import { RoutePattern } from "@/features/shops/components/route-pattern";
import { Switch } from "@/components/ui/switch";

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export function ZonesSection({ zones }: { zones: AdminZone[] }) {
  const router = useRouter();
  const update = useUpdateZone();
  const [dialog, setDialog] = useState<{ zone: AdminZone | null } | null>(null);
  const [toDisable, setToDisable] = useState<AdminZone | null>(null);
  const [query, setQuery] = useState("");
  const [hideInactive, setHideInactive] = useState(false);
  const [slotsZone, setSlotsZone] = useState<AdminZone | null>(null);

  const active = zones.filter((z) => z.isActive).length;
  const inactive = zones.length - active;

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return [...zones]
      .sort((a, b) => {
        if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
        return a.name.localeCompare(b.name, "fr");
      })
      .filter((z) => {
        if (hideInactive && !z.isActive) return false;
        if (q && !normalize(z.name).includes(q)) return false;
        return true;
      });
  }, [zones, query, hideInactive]);

  const isFiltering = query.trim() !== "" || hideInactive;

  function setActive(zone: AdminZone, isActive: boolean) {
    update.mutate(
      { zoneId: zone.id, changes: { isActive } },
      {
        onSuccess: () => {
          toast.success(isActive ? "Zone activée" : "Zone désactivée");
          router.refresh();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
        onSettled: () => setToDisable(null),
      },
    );
  }

  const addButton = (
    <Button onClick={() => setDialog({ zone: null })}>
      <Plus aria-hidden />
      Ajouter une zone
    </Button>
  );

  return (
    <section className="rounded-2xl bg-card ring-1 ring-foreground/10">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-foreground/5 p-6 sm:p-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-xl font-bold tracking-tight">Zones</h2>
            {zones.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium">
                {active} active{active > 1 ? "s" : ""}
                {inactive > 0 && (
                  <>
                    <span className="text-muted-foreground/50">·</span>
                    <span className="text-muted-foreground">
                      {inactive} désactivée{inactive > 1 ? "s" : ""}
                    </span>
                  </>
                )}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {zones.length === 0
              ? "Les zones définissent où LAFF livre."
              : "Cliquez sur une zone pour la renommer ou la désactiver."}
          </p>
        </div>
        {zones.length > 0 && addButton}
      </header>

      <div className="p-6 sm:p-8">
        {zones.length === 0 ? (
          <EmptyState
            icon={MapPinned}
            title="Aucune zone"
            description="Ajoutez les quartiers ou communes desservis. Sans zone, personne ne peut créer de point de collecte."
            action={addButton}
          />
        ) : (
          <>
            {zones.length > 4 && (
              <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <Input
                    type="search"
                    placeholder="Rechercher une zone…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="h-9 pl-9"
                    aria-label="Rechercher une zone"
                  />
                </div>
                {inactive > 0 && (
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={hideInactive}
                      onChange={(e) => setHideInactive(e.target.checked)}
                      className="size-4 accent-brand"
                    />
                    Masquer les désactivées
                  </label>
                )}
                {isFiltering && (
                  <p className="text-xs text-muted-foreground" role="status">
                    {filtered.length} résultat{filtered.length > 1 ? "s" : ""}
                  </p>
                )}
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="rounded-xl border border-dashed p-6 text-center">
                <p className="text-sm text-muted-foreground">
                  Aucune zone ne correspond à votre recherche.
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2"
                  onClick={() => {
                    setQuery("");
                    setHideInactive(false);
                  }}
                >
                  Effacer les filtres
                </Button>
              </div>
            ) : (
              <MotionConfig reducedMotion="user">
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <AnimatePresence initial={false}>
                    {filtered.map((zone) => (
                      <ZoneCard
                        key={zone.id}
                        zone={zone}
                        onRename={() => setDialog({ zone })}
                        onSlots={() => setSlotsZone(zone)}
                        onToggle={() =>
                          zone.isActive ? setToDisable(zone) : setActive(zone, true)
                        }
                        pending={update.isPending}
                      />
                    ))}
                  </AnimatePresence>
                </ul>
              </MotionConfig>
            )}
          </>
        )}
      </div>

      {dialog && (
        <ZoneDialog
          key={dialog.zone?.id ?? "new"}
          zone={dialog.zone}
          onClose={() => setDialog(null)}
        />
      )}

      {slotsZone && (
        <ZoneSlotsDialog key={slotsZone.id} zone={slotsZone} onClose={() => setSlotsZone(null)} />
      )}

      <ConfirmDialog
        open={toDisable !== null}
        onOpenChange={(open) => !open && setToDisable(null)}
        title={`Désactiver « ${toDisable?.name ?? ""} » ?`}
        description="Plus personne ne pourra commander une livraison depuis ou vers cette zone. Les points de collecte existants sont conservés."
        confirmLabel="Désactiver"
        destructive
        pending={update.isPending}
        onConfirm={() => toDisable && setActive(toDisable, false)}
      />
    </section>
  );
}

function ZoneCard({
  zone,
  onRename,
  onSlots,
  onToggle,
  pending,
}: {
  zone: AdminZone;
  onRename: () => void;
  onSlots: () => void;
  onToggle: () => void;
  pending: boolean;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.li
      layout
      variants={{
        hidden: { opacity: 0, scale: 0.95 },
        rest: { opacity: 1, scale: 1, y: 0 },
        active: { opacity: 1, scale: 1, y: -4 },
      }}
      initial="hidden"
      animate="rest"
      exit="hidden"
      whileHover={reduceMotion ? undefined : "active"}
      className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10 transition-shadow hover:shadow-lg hover:shadow-foreground/10"
    >
      <div
        className={cn("relative h-14 bg-secondary/60", !zone.isActive && "opacity-50 grayscale")}
      >
        <RoutePattern
          seed={String(zone.id)}
          stops={zone.isActive ? 1 : 0}
          className="absolute inset-0 size-full"
        />
      </div>

      <div className="relative px-3 pb-3">
        <span
          aria-hidden
          className={cn(
            "-mt-4 flex size-8 items-center justify-center rounded-xl ring-4 ring-card",
            zone.isActive ? "bg-brand text-brand-foreground" : "bg-muted text-muted-foreground",
          )}
        >
          <MapPin className="size-4" />
        </span>

        <div className="mt-1.5 flex items-center justify-between gap-2">
          <p className="truncate font-heading font-bold" title={zone.name}>
            {zone.name}
          </p>
          <span className="flex shrink-0">
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Créneaux de ${zone.name}`}
              onClick={onSlots}
            >
              <CalendarClock aria-hidden />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Renommer ${zone.name}`}
              onClick={onRename}
            >
              <Pencil aria-hidden />
            </Button>
          </span>
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-2 border-t pt-2.5">
          <span className="text-xs text-muted-foreground">
            {zone.isActive ? "Active" : "Désactivée"}
          </span>
          <Switch
            checked={zone.isActive}
            disabled={pending}
            onCheckedChange={onToggle}
            aria-label={`Zone ${zone.name} active`}
          />
        </div>
      </div>
    </motion.li>
  );
}
