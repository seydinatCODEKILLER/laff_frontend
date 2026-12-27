"use client";

import { Check, ExternalLink, FileText, TriangleAlert, X } from "lucide-react";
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
import { cn } from "@/lib/utils";
import { DOCUMENT_SLOTS, formatDocumentDate } from "../documents";
import { DOCUMENT_LABELS, verificationPaths } from "../labels";
import { useAdminDocumentUrl, useReviewPartner } from "../queries";
import type { PartnerType, VerificationDocument } from "../types";

interface ReviewWorkspaceProps {
  targetType: PartnerType;
  targetId: string;
  name: string;
  documents: VerificationDocument[];
}

type Decision = "APPROVED" | "REJECTED";

/** Documents à examiner et barre de décision : ils partagent la liste des documents déjà ouverts */
export function ReviewWorkspace({ targetType, targetId, name, documents }: ReviewWorkspaceProps) {
  const router = useRouter();
  const open = useAdminDocumentUrl();
  const review = useReviewPartner();
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [decision, setDecision] = useState<Decision | null>(null);
  const [reason, setReason] = useState("");

  const rejecting = decision === "REJECTED";
  const busy = review.isPending || review.isSuccess;
  const total = documents.length;
  const unseen = total - seen.size;
  const received = new Set(documents.map((doc) => doc.type));
  const missing = (DOCUMENT_SLOTS[targetType] ?? []).filter((slot) => !received.has(slot.type));

  function view(documentId: string) {
    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;
    open.mutate(
      { targetType, targetId, documentId },
      {
        onSuccess: (url) => {
          setSeen((previous) => new Set(previous).add(documentId));
          if (tab) tab.location.href = url;
          else window.location.assign(url);
        },
        onError: (error) => {
          tab?.close();
          toast.error(getErrorMessage(error));
        },
      },
    );
  }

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
    <>
      {total === 0 ? (
        <p
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-brand/50 bg-brand/10 p-4 text-sm"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          Aucun document envoyé. Vous ne pouvez pas valider ce dossier tant qu&apos;il est vide.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {documents.map((doc) => {
            const opening = open.isPending && open.variables?.documentId === doc.id;
            const done = seen.has(doc.id);
            return (
              <li
                key={doc.id}
                className={cn(
                  "flex flex-col gap-5 rounded-2xl border bg-card p-5 transition-colors",
                  done && "border-success/50 bg-success/5",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-12 items-center justify-center rounded-2xl",
                      done ? "bg-success/15 text-success" : "bg-brand/15",
                    )}
                  >
                    {done ? <Check className="size-5" /> : <FileText className="size-5" />}
                  </span>
                  {done && (
                    <span className="rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-medium text-success">
                      Consulté
                    </span>
                  )}
                </div>
                <div>
                  <p className="font-heading text-lg leading-tight font-bold">
                    {DOCUMENT_LABELS[doc.type]}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Envoyé le {formatDocumentDate(doc.createdAt)}
                  </p>
                </div>
                <Button
                  type="button"
                  variant={done ? "outline" : "default"}
                  className="mt-auto w-full"
                  disabled={opening}
                  onClick={() => view(doc.id)}
                >
                  <ExternalLink aria-hidden />
                  {opening ? "Ouverture…" : done ? "Rouvrir le document" : "Ouvrir le document"}
                </Button>
              </li>
            );
          })}
          {missing.map((slot) => (
            <li
              key={slot.type}
              className="flex flex-col gap-5 rounded-2xl border border-dashed bg-muted/30 p-5"
            >
              <span
                aria-hidden="true"
                className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
              >
                <FileText className="size-5" />
              </span>
              <div>
                <p className="font-heading text-lg leading-tight font-bold text-muted-foreground">
                  {slot.title}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">Pas encore envoyé</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* barre de décision flottante, toujours à portée de main */}
      <div
        role="region"
        aria-label="Décision sur le dossier"
        className="fixed bottom-5 left-1/2 z-20 w-[min(44rem,calc(100vw-2rem))] -translate-x-1/2 md:left-[calc(50%+8rem)]"
      >
        <div className="flex items-center gap-2 rounded-2xl bg-[#0f1b2d] py-2 pr-2 pl-4 text-white shadow-[0_18px_40px_-12px_rgba(15,27,45,0.6)] sm:gap-3 sm:py-2.5 sm:pr-2.5 sm:pl-5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{name}</p>
            <div className="mt-1 flex items-center gap-2">
              <div className="h-1 w-14 overflow-hidden rounded-full bg-white/15 sm:w-16">
                <div
                  className="h-full rounded-full bg-brand transition-all"
                  style={{ width: total ? `${(seen.size / total) * 100}%` : "0%" }}
                />
              </div>
              <p className="text-xs text-white/60 tabular-nums">
                {seen.size}/{total} consulté{seen.size > 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            aria-label="Refuser le dossier"
            className="h-9 shrink-0 border-white/25 bg-transparent px-2.5 text-white hover:bg-white/10 hover:text-white sm:px-4"
            onClick={() => setDecision("REJECTED")}
          >
            <X aria-hidden />
            <span className="hidden sm:inline">Refuser</span>
          </Button>
          <Button
            variant="brand"
            aria-label="Valider le dossier"
            disabled={total === 0}
            className="h-9 shrink-0 px-2.5 sm:px-4"
            onClick={() => setDecision("APPROVED")}
          >
            <Check aria-hidden />
            <span className="hidden sm:inline">Valider</span>
          </Button>
        </div>
      </div>

      <Dialog open={decision !== null} onOpenChange={(isOpen) => !isOpen && close()}>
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

          {!rejecting && unseen > 0 && (
            <p
              role="status"
              className="flex items-start gap-2 rounded-lg border border-brand/50 bg-brand/10 p-3 text-sm"
            >
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              Vous n&apos;avez pas ouvert {unseen} document{unseen > 1 ? "s" : ""} sur {total}.
            </p>
          )}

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
    </>
  );
}
