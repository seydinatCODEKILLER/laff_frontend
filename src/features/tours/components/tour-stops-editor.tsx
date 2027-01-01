"use client";

import { ArrowDown, ArrowUp, Ban, Loader2, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { PARCEL_LABELS } from "@/features/courier/labels";
import { getErrorMessage } from "@/lib/api/errors";
import { useCancelTour, useRemoveStop, useReorderStops } from "../queries";
import type { TourDetail } from "../types";
import { AssignTourSheet } from "./assign-tour-sheet";

/** Gestion des arrêts d'une tournée brouillon : ordre, retrait, proposition, annulation. */
export function TourStopsEditor({ tour }: { tour: TourDetail }) {
  const reorder = useReorderStops();
  const removeStop = useRemoveStop();
  const cancel = useCancelTour();
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const editable = tour.status === "DRAFT";
  const busy = reorder.isPending || removeStop.isPending || cancel.isPending;
  const ids = tour.deliveries.map((stop) => stop.id);

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= ids.length) return;
    const next = [...ids];
    [next[index], next[target]] = [next[target]!, next[index]!];
    reorder.mutate(
      { tourId: tour.id, deliveryIds: next },
      { onError: (error) => toast.error(getErrorMessage(error)) },
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-bold font-stretch-94%">
            Arrêts ({tour.deliveries.length})
          </h2>
          {editable && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="rounded-full"
                disabled={busy}
                onClick={() => setConfirmCancel(true)}
              >
                <Ban aria-hidden />
                Annuler la tournée
              </Button>
              <Button
                variant="brand"
                className="rounded-full"
                disabled={busy}
                onClick={() => setSheetOpen(true)}
              >
                <Send aria-hidden />
                Proposer à un partenaire
              </Button>
            </div>
          )}
        </div>

        <ol className="mt-5 space-y-2">
          {tour.deliveries.map((stop, index) => (
            <li
              key={stop.id}
              className="flex items-center gap-3 rounded-2xl border border-foreground/10 p-3 sm:p-4"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand/15 text-sm font-bold text-brand">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{stop.recipientName}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {stop.dropoffAddress} · {stop.reference}
                </p>
              </div>
              <span className="hidden shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground sm:block">
                {PARCEL_LABELS[stop.parcelSize]}
              </span>
              {editable && (
                <span className="flex shrink-0 gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remonter l'arrêt ${index + 1}`}
                    disabled={busy || index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowUp className="size-4" aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Descendre l'arrêt ${index + 1}`}
                    disabled={busy || index === ids.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDown className="size-4" aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Retirer l'arrêt ${index + 1}`}
                    disabled={busy}
                    onClick={() => setConfirmRemove(stop.id)}
                  >
                    <Trash2 className="size-4 text-destructive" aria-hidden />
                  </Button>
                </span>
              )}
            </li>
          ))}
        </ol>

        {reorder.isPending && (
          <p role="status" className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Réordonnancement…
          </p>
        )}
      </section>

      <ConfirmDialog
        open={confirmRemove !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmRemove(null);
        }}
        title="Retirer cet arrêt ?"
        description="La livraison retrouvera le flux d'attribution individuelle. Les estimations de la tournée seront recalculées."
        confirmLabel="Retirer l'arrêt"
        pending={removeStop.isPending}
        onConfirm={() => {
          const deliveryId = confirmRemove!;
          removeStop.mutate(
            { tourId: tour.id, deliveryId },
            {
              onSuccess: () => setConfirmRemove(null),
              onError: (error) => {
                setConfirmRemove(null);
                toast.error(getErrorMessage(error));
              },
            },
          );
        }}
      />

      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title="Annuler cette tournée ?"
        description="Toutes les livraisons retrouveront le flux d'attribution individuelle. Cette action ne peut pas être annulée."
        confirmLabel="Annuler la tournée"
        destructive
        pending={cancel.isPending}
        onConfirm={() => {
          cancel.mutate(tour.id, {
            onSuccess: () => setConfirmCancel(false),
            onError: (error) => {
              setConfirmCancel(false);
              toast.error(getErrorMessage(error));
            },
          });
        }}
      />

      <AssignTourSheet tour={tour} open={sheetOpen} onOpenChange={setSheetOpen} />
    </div>
  );
}
