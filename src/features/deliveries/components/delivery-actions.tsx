"use client";

import { Ban, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/api/errors";
import { useCancelDelivery, useConfirmDelivery } from "../queries";
import type { DeliveryStatus } from "../types";

interface DeliveryActionsProps {
  shopId: string;
  deliveryId: string;
  reference: string;
  status: DeliveryStatus;
}

const CONFIRMABLE: DeliveryStatus[] = ["NEW", "PENDING_CONFIRMATION"];
const CANCELLABLE: DeliveryStatus[] = ["NEW", "PENDING_CONFIRMATION", "CONFIRMED", "ASSIGNED"];
const FINAL: DeliveryStatus[] = ["DELIVERED", "CANCELLED"];

export function DeliveryActions({ shopId, deliveryId, reference, status }: DeliveryActionsProps) {
  const router = useRouter();
  const confirm = useConfirmDelivery();
  const cancel = useCancelDelivery();
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState("");

  if (FINAL.includes(status)) return null;

  function onConfirm() {
    confirm.mutate(
      { shopId, deliveryId },
      {
        onSuccess: () => {
          toast.success("Livraison confirmée. LAFF va lui trouver un livreur.");
          router.refresh();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  }

  function onCancel() {
    cancel.mutate(
      { shopId, deliveryId, reason: reason.trim() },
      {
        onSuccess: () => {
          toast.success("Livraison annulée");
          setCancelling(false);
          setReason("");
          router.refresh();
        },
      },
    );
  }

  return (
    <div className="space-y-2">
      {CONFIRMABLE.includes(status) && (
        <Button
          variant="brand"
          size="xl"
          className="w-full"
          onClick={onConfirm}
          disabled={confirm.isPending}
        >
          <Check aria-hidden />
          {confirm.isPending ? "Confirmation…" : "Confirmer la livraison"}
        </Button>
      )}

      {CANCELLABLE.includes(status) ? (
        <Button
          variant="outline"
          className="w-full text-destructive hover:text-destructive"
          onClick={() => setCancelling(true)}
        >
          <Ban aria-hidden />
          Annuler la livraison
        </Button>
      ) : (
        <p className="text-sm text-muted-foreground">
          Le colis est en route : pour annuler, contactez LAFF.
        </p>
      )}

      <Dialog
        open={cancelling}
        onOpenChange={(open) => !open && !cancel.isPending && setCancelling(false)}
      >
        <DialogContent className="gap-5 p-6 sm:max-w-md">
          <DialogHeader className="gap-1">
            <DialogTitle className="text-lg font-semibold">Annuler {reference} ?</DialogTitle>
            <DialogDescription>
              Dites-nous pourquoi : le livreur déjà prévenu en sera informé.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="cancel-reason">Motif</Label>
            <Textarea
              id="cancel-reason"
              rows={3}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Exemple : le client a annulé sa commande"
            />
            {cancel.error && (
              <p role="alert" className="text-xs text-destructive">
                {getErrorMessage(cancel.error)}
              </p>
            )}
          </div>
          <DialogFooter className="-mx-6 -mb-6 px-6 py-4">
            <Button
              variant="outline"
              onClick={() => setCancelling(false)}
              disabled={cancel.isPending}
            >
              Retour
            </Button>
            <Button
              variant="destructive"
              onClick={onCancel}
              disabled={cancel.isPending || reason.trim().length === 0}
            >
              {cancel.isPending ? "Annulation…" : "Annuler la livraison"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
