"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { getErrorMessage } from "@/lib/api/errors";
import type { VerificationStatus } from "@/types/common";
import { DOCUMENT_SLOTS, formatDocumentDate } from "../documents";
import { useDocumentUrl, useUploadDocument } from "../queries";
import type { DocumentType, LatestReview, PartnerType, VerificationDocument } from "../types";
import { DocumentSlot } from "./document-slot";
import { CircleAlert } from "lucide-react";

interface DocumentsPanelProps {
  targetType: PartnerType;
  targetId: string;
  status: VerificationStatus;
  documents: VerificationDocument[];
  review?: LatestReview | null;
  /** Seul le propriétaire peut envoyer des documents */
  canEdit: boolean;
}

const SUBJECT: Record<
  PartnerType,
  { done: string; suspended: string; need: string; replace: string }
> = {
  SHOP: {
    done: "Votre boutique est validée.",
    suspended: "Boutique suspendue",
    need: "valider votre boutique",
    replace:
      "Votre boutique repassera en attente de validation et ne pourra plus créer de livraisons tant que LAFF ne l'aura pas revalidée.",
  },
  COURIER: {
    done: "Votre profil est validé.",
    suspended: "Compte suspendu",
    need: "valider votre profil",
    replace:
      "Votre profil repassera en attente de validation et vous ne recevrez plus de propositions tant que LAFF ne l'aura pas revalidé.",
  },
  COMPANY: {
    done: "Votre société est validée.",
    suspended: "Société suspendue",
    need: "valider votre société",
    replace:
      "Votre société repassera en attente de validation tant que LAFF ne l'aura pas revalidée.",
  },
};

function intro(
  status: VerificationStatus,
  count: number,
  canEdit: boolean,
  partner: PartnerType,
): string {
  const subject = SUBJECT[partner];
  if (!canEdit) return "Seul le propriétaire peut gérer les documents.";
  switch (status) {
    case "APPROVED":
      return `${subject.done} Remplacer un document la remet en attente de validation.`;
    case "REJECTED":
      return "Dossier refusé. Remplacez les documents concernés : le nouvel envoi relance la vérification.";
    case "SUSPENDED":
      return `${subject.suspended} : l'envoi de documents est désactivé. Contactez LAFF.`;
    default:
      return count === 0
        ? `Envoyez au moins un document pour que LAFF puisse ${subject.need}.`
        : "Dossier reçu. LAFF l'examine. Vous pouvez compléter ou remplacer un document.";
  }
}

export function DocumentsPanel({
  targetType,
  targetId,
  status,
  documents,
  review,
  canEdit,
}: DocumentsPanelProps) {
  const router = useRouter();
  const upload = useUploadDocument();
  const documentUrl = useDocumentUrl();
  const [toReplace, setToReplace] = useState<{ type: DocumentType; file: File } | null>(null);
  const slots = DOCUMENT_SLOTS[targetType] ?? [];
  const byType = new Map(documents.map((doc) => [doc.type, doc]));
  const notice = review && review.status === status ? review : null;
  const locked = !canEdit || status === "SUSPENDED";

  function send(type: DocumentType, file: File) {
    upload.mutate(
      { targetType, targetId, type, file },
      {
        onSuccess: () => {
          toast.success("Document envoyé");
          router.refresh();
        },
      },
    );
  }

  function onSelect(type: DocumentType, file: File) {
    if (status === "APPROVED" && byType.has(type)) setToReplace({ type, file });
    else send(type, file);
  }

  function view(documentId: string) {
    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;
    documentUrl.mutate(
      { targetType, targetId, documentId },
      {
        onSuccess: (url) => {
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

  return (
    <div className="space-y-4">
      {notice && (
        <div
          role="status"
          className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm"
        >
          <p className="flex items-center gap-2 font-medium text-destructive">
            <CircleAlert className="size-4 shrink-0" aria-hidden />
            {notice.status === "REJECTED" ? "Dossier refusé" : "Suspendu"} le{" "}
            {formatDocumentDate(notice.createdAt)}
          </p>
          {notice.reason && <p className="mt-2 whitespace-pre-line">{notice.reason}</p>}
        </div>
      )}
      <p className="text-sm text-muted-foreground">{intro(status, documents.length, canEdit, targetType)}</p>

      <ul className="space-y-3">
        {slots.map((slot) => {
          const current = byType.get(slot.type);
          return (
            <li key={slot.type}>
              <DocumentSlot
                title={slot.title}
                description={slot.description}
                sentAt={current?.createdAt}
                viewing={documentUrl.isPending && documentUrl.variables?.documentId === current?.id}
                onView={current ? () => view(current.id) : undefined}
                pending={upload.isPending && upload.variables?.type === slot.type}
                disabled={locked || upload.isPending}
                error={
                  upload.variables?.type === slot.type && upload.error
                    ? getErrorMessage(upload.error)
                    : null
                }
                onSelect={(file) => onSelect(slot.type, file)}
              />
            </li>
          );
        })}
      </ul>

      <p className="text-xs text-muted-foreground">
        JPEG, PNG ou PDF, 5 Mo maximum par document. Vous seul et l&apos;équipe LAFF pouvez les
        consulter..
      </p>

      <ConfirmDialog
        open={toReplace !== null}
        onOpenChange={(open) => !open && setToReplace(null)}
        title="Remplacer ce document ?"
        description={SUBJECT[targetType].replace}
        confirmLabel="Remplacer"
        pending={upload.isPending}
        onConfirm={() => {
          if (!toReplace) return;
          send(toReplace.type, toReplace.file);
          setToReplace(null);
        }}
      />
    </div>
  );
}
