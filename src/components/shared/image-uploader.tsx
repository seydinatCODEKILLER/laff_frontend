"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { IMAGE_TYPES, validateImage } from "@/lib/images";

interface ImageUploaderProps {
  /** Nom du champ, lu par les lecteurs d'écran */
  title: string;
  description: string;
  imageUrl: string | null;
  alt: string;
  fallback: string;
  pending?: boolean;
  disabled?: boolean;
  error?: string | null;
  addLabel?: string;
  changeLabel?: string;
  onSelect: (file: File) => void;
}

export function ImageUploader({
  title,
  description,
  imageUrl,
  alt,
  fallback,
  pending,
  disabled,
  error,
  addLabel = "Ajouter une image",
  changeLabel = "Changer l'image",
  onSelect,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const message = fileError ?? error;

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // permet de choisir deux fois le même fichier
    if (!file) return;
    const problem = validateImage(file);
    if (problem) return setFileError(problem);
    setFileError(null);
    onSelect(file);
  }

  return (
    <div role="group" aria-label={title} className="flex flex-wrap items-center gap-5">
      <Avatar className="size-20 ring-1 ring-foreground/10">
        {imageUrl && <AvatarImage src={imageUrl} alt={alt} />}
        <AvatarFallback className="bg-brand/15 text-xl font-semibold">{fallback}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 space-y-2">
        <input
          ref={inputRef}
          type="file"
          accept={IMAGE_TYPES.join(",")}
          className="sr-only"
          tabIndex={-1}
          onChange={onChange}
        />
        <Button
          type="button"
          variant="outline"
          disabled={pending || disabled}
          onClick={() => inputRef.current?.click()}
        >
          {pending ? "Envoi…" : imageUrl ? changeLabel : addLabel}
        </Button>
        <p className="text-xs text-muted-foreground">{description}</p>
        {message && (
          <p role="alert" className="text-xs text-destructive">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}