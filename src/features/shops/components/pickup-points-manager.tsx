"use client";

import { LocateFixed, MapPin, MapPinOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Zone } from "@/features/pricing/types";
import { getErrorMessage } from "@/lib/api/errors";
import { useDeletePickupPoint } from "../queries";
import type { PickupPoint } from "../types";
import { PickupPointDialog } from "./pickup-point-dialog";

interface PickupPointsManagerProps {
  shopId: string;
  points: PickupPoint[];
  zones: Zone[];
}

export function PickupPointsManager({ shopId, points, zones }: PickupPointsManagerProps) {
  const router = useRouter();
  const remove = useDeletePickupPoint();
  const [dialog, setDialog] = useState<{ point: PickupPoint | null } | null>(null);
  const [toDelete, setToDelete] = useState<PickupPoint | null>(null);
  const zoneNames = new Map(zones.map((zone) => [zone.id, zone.name]));

  function confirmDelete() {
    if (!toDelete) return;
    remove.mutate(
      { shopId, pointId: toDelete.id },
      {
        onSuccess: () => {
          toast.success("Point de collecte supprimé");
          router.refresh();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
        onSettled: () => setToDelete(null),
      },
    );
  }

  const addButton = (
    <Button onClick={() => setDialog({ point: null })} disabled={zones.length === 0}>
      <Plus aria-hidden />
      Ajouter un point
    </Button>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-muted-foreground">
          Une zone et une position GPS sont nécessaires : sans elles, aucune livraison ne peut partir
          de ce point.
        </p>
        {points.length > 0 && addButton}
      </div>

      {zones.length === 0 && (
        <p role="status" className="rounded-lg border bg-muted/50 p-3 text-sm">
          Aucune zone n&apos;est disponible pour l&apos;instant. Contactez LAFF.
        </p>
      )}

      {points.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="Aucun point de collecte"
          description="Ajoutez l'adresse d'où partiront vos colis."
          action={addButton}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {points.map((point) => {
            const zoneName = point.zoneId ? zoneNames.get(point.zoneId) : undefined;
            const hasGps = point.latitude != null && point.longitude != null;
            return (
              <li
                key={point.id}
                className="flex items-start gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 transition-all hover:ring-foreground/25"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/15">
                  <MapPin className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <p className="truncate font-medium">{point.label}</p>
                    <p className="text-sm text-muted-foreground">{point.address}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {zoneName ? (
                      <Badge variant="outline" className="font-normal text-muted-foreground">
                        {zoneName}
                      </Badge>
                    ) : (
                      <Badge variant="destructive">Zone manquante</Badge>
                    )}
                    {hasGps ? (
                      <Badge variant="secondary" className="font-normal">
                        <LocateFixed aria-hidden />
                        GPS enregistré
                      </Badge>
                    ) : (
                      <Badge variant="destructive">
                        <MapPinOff aria-hidden />
                        Position GPS manquante
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Modifier ${point.label}`}
                    onClick={() => setDialog({ point })}
                  >
                    <Pencil aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Supprimer ${point.label}`}
                    onClick={() => setToDelete(point)}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {dialog && (
        <PickupPointDialog
          key={dialog.point?.id ?? "new"}
          shopId={shopId}
          point={dialog.point}
          zones={zones}
          onClose={() => setDialog(null)}
        />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Supprimer ce point de collecte ?"
        description={`« ${toDelete?.label ?? ""} » sera supprimé définitivement.`}
        confirmLabel="Supprimer"
        destructive
        pending={remove.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}