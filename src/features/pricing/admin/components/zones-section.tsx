// src/features/pricing/admin/components/zones-section.tsx
"use client";

import { MapPin, MapPinned, Pencil, Plus, Power } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { useUpdateZone } from "../queries";
import type { AdminZone } from "../types";
import { ZoneDialog } from "./zone-dialog";

export function ZonesSection({ zones }: { zones: AdminZone[] }) {
  const router = useRouter();
  const update = useUpdateZone();
  const [dialog, setDialog] = useState<{ zone: AdminZone | null } | null>(null);
  const [toDisable, setToDisable] = useState<AdminZone | null>(null);

  const sorted = useMemo(
    () =>
      [...zones].sort((a, b) => {
        if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
        return a.name.localeCompare(b.name, "fr");
      }),
    [zones],
  );

  const active = zones.filter((z) => z.isActive).length;
  const inactive = zones.length - active;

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
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map((zone) => (
              <li
                key={zone.id}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl border bg-card p-3 transition-all",
                  zone.isActive
                    ? "border-foreground/10 hover:border-foreground/20 hover:shadow-sm"
                    : "border-transparent bg-muted/40 hover:bg-muted/60",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                    zone.isActive ? "bg-brand/15 text-brand" : "bg-muted text-muted-foreground",
                  )}
                >
                  <MapPin className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{zone.name}</p>
                  <p
                    className={cn(
                      "mt-0.5 inline-flex items-center gap-1.5 text-xs",
                      zone.isActive
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-muted-foreground",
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
                <div className="flex shrink-0 gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Renommer ${zone.name}`}
                    onClick={() => setDialog({ zone })}
                  >
                    <Pencil aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`${zone.isActive ? "Désactiver" : "Activer"} ${zone.name}`}
                    disabled={update.isPending}
                    onClick={() => (zone.isActive ? setToDisable(zone) : setActive(zone, true))}
                  >
                    <Power aria-hidden />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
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
