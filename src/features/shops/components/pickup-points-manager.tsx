/* eslint-disable react/no-unescaped-entities */
"use client";

import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
      <Plus className="size-4" aria-hidden />
      Ajouter un point
    </Button>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Chaque point doit avoir une zone : sans elle, aucune livraison ne peut en partir.
        </p>
        {points.length > 0 && addButton}
      </div>

      {zones.length === 0 && (
        <p role="status" className="rounded-md border bg-muted/50 p-3 text-sm">
          Aucune zone n'est disponible pour l'instant. Contactez LAFF.
        </p>
      )}

      {points.length === 0 ? (
        <EmptyState
          title="Aucun point de collecte"
          description="Ajoutez l'adresse d'où partiront vos colis."
          action={addButton}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {points.map((point) => {
            const zoneName = point.zoneId ? zoneNames.get(point.zoneId) : undefined;
            return (
              <Card key={point.id}>
                <CardContent className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <p className="flex items-center gap-2 font-medium">
                      <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                      <span className="truncate">{point.label}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">{point.address}</p>
                    <p className={zoneName ? "text-sm" : "text-sm text-destructive"}>
                      {zoneName ? `Zone : ${zoneName}` : "Zone manquante ou désactivée"}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Modifier ${point.label}`}
                      onClick={() => setDialog({ point })}
                    >
                      <Pencil className="size-4" aria-hidden />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Supprimer ${point.label}`}
                      onClick={() => setToDelete(point)}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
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
