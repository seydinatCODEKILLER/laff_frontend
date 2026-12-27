"use client";

import { MapPin, MapPinned, Pencil, Plus, Power, Search } from "lucide-react";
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
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((zone) => (
                  <ZoneCard
                    key={zone.id}
                    zone={zone}
                    onRename={() => setDialog({ zone })}
                    onToggle={() => (zone.isActive ? setToDisable(zone) : setActive(zone, true))}
                    pending={update.isPending}
                  />
                ))}
              </ul>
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
  onToggle,
  pending,
}: {
  zone: AdminZone;
  onRename: () => void;
  onToggle: () => void;
  pending: boolean;
}) {
  return (
    <li
      className={cn(
        "group relative flex items-center gap-3 rounded-xl border p-3 transition-all",
        zone.isActive
          ? "border-foreground/10 bg-card hover:border-foreground/20 hover:shadow-sm"
          : "border-transparent bg-muted/40 hover:bg-muted/60",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors",
          zone.isActive ? "bg-brand/15 text-brand" : "bg-muted text-muted-foreground",
        )}
      >
        <MapPin className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium" title={zone.name}>
          {zone.name}
        </p>
        <p
          className={cn(
            "mt-0.5 inline-flex items-center gap-1.5 text-xs",
            zone.isActive ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "size-1.5 rounded-full",
              zone.isActive ? "bg-emerald-500" : "bg-muted-foreground/50",
            )}
          />
          {zone.isActive ? "Active" : "Désactivée"}
        </p>
      </div>
      {/* Actions : visibles sur mobile, révélées au hover/focus sur desktop */}
      <div className="flex shrink-0 gap-0.5 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
        <Button variant="ghost" size="icon" aria-label={`Renommer ${zone.name}`} onClick={onRename}>
          <Pencil aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`${zone.isActive ? "Désactiver" : "Activer"} ${zone.name}`}
          disabled={pending}
          onClick={onToggle}
        >
          <Power aria-hidden />
        </Button>
      </div>
    </li>
  );
}
