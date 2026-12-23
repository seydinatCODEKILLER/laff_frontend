"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { getErrorMessage } from "@/lib/api/errors";
import type { VerificationStatus } from "@/types/common";
import { DOCUMENT_SLOTS } from "../documents";
import { useDocumentUrl, useUploadDocument } from "../queries";
import type { DocumentType, PartnerType, VerificationDocument } from "../types";
import { DocumentSlot } from "./document-slot";

interface DocumentsPanelProps {
  targetType: PartnerType;
  targetId: string;
  status: VerificationStatus;
  documents: VerificationDocument[];
  /** Seul le propriétaire peut envoyer des documents */
  canEdit: boolean;
}

function intro(status: VerificationStatus, count: number, canEdit: boolean): string {
  if (!canEdit) return "Seul le propriétaire peut gérer les documents.";
  switch (status) {
    case "APPROVED":
      return "Votre boutique est validée. Remplacer un document la remet en attente de validation.";
    case "REJECTED":
      return "Dossier refusé. Remplacez les documents concernés : le nouvel envoi relance la vérification.";
    case "SUSPENDED":
      return "Boutique suspendue : l'envoi de documents est désactivé. Contactez LAFF.";
    default:
      return count === 0
        ? "Envoyez au moins un document pour que LAFF puisse valider votre boutique."
        : "Dossier reçu. LAFF l'examine. Vous pouvez compléter ou remplacer un document.";
  }
}

export function DocumentsPanel({
  targetType,
  targetId,
  status,
  documents,
  canEdit,
}: DocumentsPanelProps) {
  const router = useRouter();
  const upload = useUploadDocument();
  const documentUrl = useDocumentUrl();
  const [toReplace, setToReplace] = useState<{ type: DocumentType; file: File } | null>(null);
  const slots = DOCUMENT_SLOTS[targetType] ?? [];
  const byType = new Map(documents.map((doc) => [doc.type, doc]));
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
      <p className="text-sm text-muted-foreground">{intro(status, documents.length, canEdit)}</p>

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
        description="Votre boutique repassera en attente de validation et ne pourra plus créer de livraisons tant que LAFF ne l'aura pas revalidée."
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
