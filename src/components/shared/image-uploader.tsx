"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { IMAGE_TYPES, validateImage } from "@/lib/images";

interface ImageUploaderProps {
  title: string;
  description: string;
  imageUrl: string | null;
  alt: string;
  fallback: string;
  pending?: boolean;
  disabled?: boolean;
  error?: string | null;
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
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-4">
        <Avatar className="size-20">
          {imageUrl && <AvatarImage src={imageUrl} alt={alt} />}
          <AvatarFallback className="text-xl">{fallback}</AvatarFallback>
        </Avatar>
        <div className="space-y-2">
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
            {pending ? "Envoi…" : imageUrl ? "Changer l'image" : "Ajouter une image"}
          </Button>
          {message && (
            <p role="alert" className="text-xs text-destructive">
              {message}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
