"use client";

import { MapPin, MapPinned, Pencil, Plus, Power } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
  const active = zones.filter((zone) => zone.isActive).length;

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
    <section className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold tracking-tight">Zones</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {zones.length === 0
              ? "Les zones définissent où LAFF livre."
              : `${active} active${active > 1 ? "s" : ""} sur ${zones.length}.`}
          </p>
        </div>
        {zones.length > 0 && addButton}
      </div>

      <div className="mt-6">
        {zones.length === 0 ? (
          <EmptyState
            icon={MapPinned}
            title="Aucune zone"
            description="Ajoutez les quartiers ou communes desservis. Sans zone, personne ne peut créer de point de collecte."
            action={addButton}
          />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {zones.map((zone) => (
              <li
                key={zone.id}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-3",
                  !zone.isActive && "bg-muted/40",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg",
                    zone.isActive ? "bg-brand/15" : "bg-muted text-muted-foreground",
                  )}
                >
                  <MapPin className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{zone.name}</p>
                  {!zone.isActive && <p className="text-xs text-muted-foreground">Désactivée</p>}
                </div>
                <div className="flex shrink-0 gap-0.5">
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