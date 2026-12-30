"use client";

import { Check, Eye, FileUp, Upload } from "lucide-react";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DOCUMENT_ACCEPT, formatDocumentDate, validateDocument } from "../documents";

interface DocumentSlotProps {
  title: string;
  description: string;
  /** Ouverture du document en cours */
  viewing?: boolean;
  /** Absent tant qu'aucun document n'est envoyé */
  onView?: () => void;
  /** Date d'envoi du document actuel, s'il existe */
  sentAt?: string;
  pending: boolean;
  disabled: boolean;
  error?: string | null;
  onSelect: (file: File) => void;
}

export function DocumentSlot({
  title,
  description,
  viewing,
  onView,
  sentAt,
  pending,
  disabled,
  error,
  onSelect,
}: DocumentSlotProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const locked = disabled || pending;
  const message = fileError ?? error;

  function handle(file: File | undefined) {
    if (!file) return;
    const problem = validateDocument(file);
    setFileError(problem);
    if (!problem) onSelect(file);
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // permet de choisir deux fois le même fichier
    handle(file);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (!locked) handle(event.dataTransfer.files[0]);
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        if (!locked) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        "flex flex-wrap items-center gap-3 rounded-2xl border-2 p-4 transition-colors",
        sentAt
          ? "border-transparent bg-card shadow-sm shadow-foreground/5"
          : "border-dashed border-foreground/10",
        dragging && "border-brand bg-brand/10",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-full",
          sentAt ? "bg-success/10 text-success" : "bg-brand/15 text-brand",
        )}
      >
        {sentAt ? <Check className="size-5" /> : <FileUp className="size-5" />}
      </span>

      <div className="min-w-0 flex-1 basis-48">
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-muted-foreground">
          {sentAt ? `Envoyé le ${formatDocumentDate(sentAt)}` : description}
        </p>
        {message && (
          <p role="alert" className="mt-1 text-xs text-destructive">
            {message}
          </p>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={DOCUMENT_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-label={title}
        onChange={onChange}
      />
      <div className="ml-auto flex gap-2">
        {sentAt && onView && (
          <Button
            type="button"
            variant="ghost"
            className="rounded-full"
            disabled={viewing}
            onClick={onView}
          >
            <Eye aria-hidden />
            {viewing ? "Ouverture…" : "Voir"}
          </Button>
        )}
        <Button
          type="button"
          variant={sentAt ? "outline" : "brand"}
          className="rounded-full"
          disabled={locked}
          onClick={() => inputRef.current?.click()}
        >
          {!sentAt && <Upload aria-hidden />}
          {pending ? "Envoi…" : sentAt ? "Remplacer" : "Envoyer"}
        </Button>
      </div>
    </div>
  );
}