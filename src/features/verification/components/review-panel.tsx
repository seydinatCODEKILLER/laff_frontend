"use client";

import { Check, ShieldCheck, X } from "lucide-react";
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
import { verificationPaths } from "../labels";
import { useReviewPartner } from "../queries";
import type { PartnerType } from "../types";

interface ReviewPanelProps {
  targetType: PartnerType;
  targetId: string;
  name: string;
  documentCount: number;
}

type Decision = "APPROVED" | "REJECTED";

export function ReviewPanel({ targetType, targetId, name, documentCount }: ReviewPanelProps) {
  const router = useRouter();
  const review = useReviewPartner();
  const [decision, setDecision] = useState<Decision | null>(null);
  const [reason, setReason] = useState("");
  const rejecting = decision === "REJECTED";
  const busy = review.isPending || review.isSuccess;

  function close() {
    if (busy) return;
    setDecision(null);
    setReason("");
    review.reset();
  }

  function submit() {
    if (!decision) return;
    review.mutate(
      {
        targetType,
        targetId,
        status: decision,
        ...(rejecting && { reason: reason.trim() }),
      },
      {
        onSuccess: () => {
          toast.success(decision === "APPROVED" ? "Dossier validé" : "Dossier refusé");
          router.push(verificationPaths.queue());
          router.refresh();
        },
      },
    );
  }

  return (
    <aside
      aria-labelledby="decision-title"
      className="relative space-y-5 overflow-hidden rounded-2xl bg-[#0f1b2d] p-6 text-white lg:sticky lg:top-8"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground"
        >
          <ShieldCheck className="size-5" />
        </span>
        <div>
          <h2
            id="decision-title"
            className="font-heading text-xl leading-tight font-bold tracking-tight"
          >
            Décision
          </h2>
          <p className="mt-0.5 text-sm text-white/70">
            {documentCount === 0
              ? "Aucun document reçu"
              : `${documentCount} document${documentCount > 1 ? "s" : ""} à examiner`}
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        <Button
          variant="brand"
          size="xl"
          className="w-full"
          disabled={documentCount === 0}
          onClick={() => setDecision("APPROVED")}
        >
          <Check aria-hidden />
          Valider le dossier
        </Button>
        <Button
          variant="outline"
          size="xl"
          className="w-full border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
          onClick={() => setDecision("REJECTED")}
        >
          <X aria-hidden />
          Refuser
        </Button>
      </div>

      <p className="text-xs text-white/60">
        {documentCount === 0
          ? "La validation est bloquée tant qu'aucun document n'est envoyé."
          : "Ouvrez chaque document avant de décider. Un refus doit toujours être motivé."}
      </p>

      {/* trajet décoratif, le motif signature de LAFF */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 48"
        className="pointer-events-none h-10 w-full opacity-80"
      >
        <path
          d="M8 40 C 60 40, 70 8, 120 8 S 190 36, 232 10"
          fill="none"
          stroke="rgb(255 255 255 / 0.22)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="1 8"
        />
        <circle cx="8" cy="40" r="4" fill="rgb(255 255 255 / 0.5)" />
        <circle cx="232" cy="10" r="5" fill="var(--brand)" />
      </svg>

      <Dialog open={decision !== null} onOpenChange={(open) => !open && close()}>
        <DialogContent className="gap-5 p-6 sm:max-w-md">
          <DialogHeader className="gap-3">
            <span
              aria-hidden="true"
              className={
                rejecting
                  ? "flex size-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive"
                  : "flex size-11 items-center justify-center rounded-xl bg-brand/15"
              }
            >
              {rejecting ? <X className="size-5" /> : <Check className="size-5" />}
            </span>
            <div className="space-y-1">
              <DialogTitle className="text-lg font-semibold">
                {rejecting ? `Refuser « ${name} » ?` : `Valider « ${name} » ?`}
              </DialogTitle>
              <DialogDescription>
                {rejecting
                  ? "Indiquez ce qui manque ou ne va pas. Le motif est conservé dans l'historique du dossier."
                  : "Il pourra commencer à travailler avec LAFF dès maintenant."}
              </DialogDescription>
            </div>
          </DialogHeader>

          {rejecting && (
            <div className="space-y-2">
              <Label htmlFor="review-reason">Motif</Label>
              <Textarea
                id="review-reason"
                rows={3}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Exemple : la pièce d'identité est illisible"
              />
            </div>
          )}
          {review.error && (
            <p role="alert" className="text-sm text-destructive">
              {getErrorMessage(review.error)}
            </p>
          )}

          <DialogFooter className="-mx-6 -mb-6 px-6 py-4">
            <Button variant="outline" onClick={close} disabled={busy}>
              Retour
            </Button>
            <Button
              variant={rejecting ? "destructive" : "brand"}
              onClick={submit}
              disabled={busy || (rejecting && reason.trim().length === 0)}
            >
              {busy ? "Envoi…" : rejecting ? "Refuser le dossier" : "Valider le dossier"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
