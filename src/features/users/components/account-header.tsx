"use client";

import { Camera, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ROLE_LABELS } from "@/config/roles";
import { getErrorMessage } from "@/lib/api/errors";
import type { SessionUser } from "@/lib/auth/types";
import { AVATAR_MAX_BYTES, AVATAR_TYPES } from "../schemas";
import { useUploadAvatar } from "../queries";

const memberSince = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(iso),
  );

/** En-tête de la page : bandeau, photo modifiable d'un clic, nom et repères du compte */
export function AccountHeader({ user }: { user: SessionUser }) {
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
    <header>
      <h1 className="sr-only">Mon compte</h1>

      <div
        aria-hidden="true"
        className="relative h-28 overflow-hidden rounded-2xl bg-[#0f1b2d] sm:h-36"
      >
        <div className="absolute inset-0 bg-[repeating-linear-gradient(120deg,transparent_0_56px,rgba(255,255,255,0.045)_56px_57px)]" />
        <svg
          viewBox="0 0 800 160"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
        >
          <path
            d="M-10 130 C 140 130, 200 40, 360 60 S 600 150, 810 50"
            fill="none"
            stroke="#ffc400"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="1 11"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      <div className="-mt-12 flex flex-col gap-3 px-4 sm:-mt-14 sm:flex-row sm:items-start sm:gap-5 sm:px-6">
        <div className="relative w-fit shrink-0">
          <Avatar className="size-24 ring-4 ring-background sm:size-28">
            {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="Votre photo de profil" />}
            <AvatarFallback className="bg-brand text-3xl font-semibold text-brand-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>
          <input
            ref={inputRef}
            type="file"
            accept={AVATAR_TYPES.join(",")}
            className="sr-only"
            onChange={onChange}
            tabIndex={-1}
          />
          <button
            type="button"
            disabled={upload.isPending}
            onClick={() => inputRef.current?.click()}
            aria-label={
              user.avatarUrl ? "Changer la photo de profil" : "Ajouter une photo de profil"
            }
            className="absolute right-0 bottom-0 flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-background transition-colors outline-none hover:bg-primary/85 focus-visible:ring-ring disabled:opacity-70"
          >
            {upload.isPending ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Camera className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="min-w-0 sm:pt-17">
          <p className="truncate font-heading text-3xl font-extrabold tracking-tight font-stretch-94% sm:text-4xl">
            {user.firstName} {user.lastName}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {ROLE_LABELS[user.role]}, membre depuis {memberSince(user.createdAt)}
          </p>
        </div>
      </div>

      {message && (
        <p role="alert" className="mt-3 px-4 text-sm text-destructive sm:px-6">
          {message}
        </p>
      )}
    </header>
  );
}
