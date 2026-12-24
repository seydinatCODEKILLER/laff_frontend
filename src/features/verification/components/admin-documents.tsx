"use client";

import { Check, ExternalLink, FileText, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { DOCUMENT_SLOTS, formatDocumentDate } from "../documents";
import { DOCUMENT_LABELS } from "../labels";
import { useAdminDocumentUrl } from "../queries";
import type { PartnerType, VerificationDocument } from "../types";

interface AdminDocumentsProps {
  targetType: PartnerType;
  targetId: string;
  documents: VerificationDocument[];
}

export function AdminDocuments({ targetType, targetId, documents }: AdminDocumentsProps) {
  const open = useAdminDocumentUrl();
  // Simple repère de travail : les documents ouverts pendant cette visite
  const [seen, setSeen] = useState<Set<string>>(new Set());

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

  if (documents.length === 0) {
    return (
      <p
        role="status"
        className="flex items-start gap-2.5 rounded-xl border border-brand/50 bg-brand/10 p-4 text-sm"
      >
        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        Aucun document envoyé. Vous ne pouvez pas valider ce dossier tant qu&apos;il est vide.
      </p>
    );
  }

  const received = new Set(documents.map((doc) => doc.type));
  const missing = (DOCUMENT_SLOTS[targetType] ?? []).filter((slot) => !received.has(slot.type));

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {seen.size} document{seen.size > 1 ? "s" : ""} consulté{seen.size > 1 ? "s" : ""} sur{" "}
        {documents.length}
      </p>
      <ul className="space-y-3">
        {documents.map((doc) => {
          const opening = open.isPending && open.variables?.documentId === doc.id;
          const done = seen.has(doc.id);
          return (
            <li
              key={doc.id}
              className={cn(
                "flex items-center gap-4 rounded-2xl border bg-card p-4 transition-colors",
                done && "border-success/40",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl",
                  done ? "bg-success/15 text-success" : "bg-brand/15",
                )}
              >
                {done ? <Check className="size-5" /> : <FileText className="size-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{DOCUMENT_LABELS[doc.type]}</p>
                <p className="text-sm text-muted-foreground">
                  {done ? "Consulté · " : ""}Envoyé le {formatDocumentDate(doc.createdAt)}
                </p>
              </div>
              <Button
                type="button"
                variant={done ? "outline" : "default"}
                disabled={opening}
                onClick={() => view(doc.id)}
              >
                <ExternalLink aria-hidden />
                {opening ? "Ouverture…" : done ? "Rouvrir" : "Ouvrir"}
              </Button>
            </li>
          );
        })}
        {missing.map((slot) => (
          <li
            key={slot.type}
            className="flex items-center gap-4 rounded-2xl border border-dashed bg-muted/30 p-4"
          >
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground"
            >
              <FileText className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-muted-foreground">{slot.title}</p>
              <p className="text-sm text-muted-foreground">Pas encore envoyé</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
