"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getErrorMessage } from "@/lib/api/errors";
import type { SessionUser } from "@/lib/auth/types";
import { AVATAR_MAX_BYTES, AVATAR_TYPES } from "../schemas";
import { useUploadAvatar } from "../queries";

export function AvatarUploader({ user }: { user: SessionUser }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const upload = useUploadAvatar();
  const initials = `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();
  const message = fileError ?? (upload.error ? getErrorMessage(upload.error) : null);

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!AVATAR_TYPES.includes(file.type))
      return setFileError("Formats acceptés : JPEG, PNG ou WebP");
    if (file.size > AVATAR_MAX_BYTES) return setFileError("L'image dépasse 5 Mo");

    setFileError(null);
    upload.mutate(file, {
      onSuccess: () => {
        toast.success("Photo mise à jour");
        router.refresh();
      },
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Photo de profil</CardTitle>
        <CardDescription>JPEG, PNG ou WebP, 5 Mo maximum.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-4">
        <Avatar className="size-20">
          {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="Votre photo de profil" />}
          <AvatarFallback className="text-xl">{initials}</AvatarFallback>
        </Avatar>
        <div className="space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept={AVATAR_TYPES.join(",")}
            className="sr-only"
            onChange={onChange}
            tabIndex={-1}
          />
          <Button
            type="button"
            variant="outline"
            disabled={upload.isPending}
            onClick={() => inputRef.current?.click()}
          >
            {upload.isPending
              ? "Envoi…"
              : user.avatarUrl
                ? "Changer la photo"
                : "Ajouter une photo"}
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
