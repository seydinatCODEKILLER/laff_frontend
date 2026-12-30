"use client";

import { motion, useReducedMotion } from "framer-motion";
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

const ROUTE =
  "M-10 112 C60 112 130 60 220 70 C310 80 330 112 420 100 C510 88 520 46 610 56 C700 66 730 80 810 60";
const STOPS = [
  [220, 70],
  [420, 100],
  [610, 56],
];

/** Plan de quartier de nuit, avec un itinéraire de livraison */
function MapBanner() {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative h-32 overflow-hidden rounded-3xl bg-[#0f1b2d] sm:h-40"
    >
      <svg
        viewBox="0 0 800 160"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full"
      >
        {/* Rues */}
        <g transform="rotate(-8 400 80)" stroke="#fff" fill="none">
          <path d="M-80 38H880M-80 128H880" strokeWidth="12" strokeOpacity="0.06" />
          <path
            d="M90 -80V240M270 -80V240M470 -80V240M660 -80V240"
            strokeWidth="7"
            strokeOpacity="0.05"
          />
          <path
            d="M-80 84H880M180 -80V240M370 -80V240M565 -80V240M740 -80V240"
            strokeWidth="1.5"
            strokeOpacity="0.07"
          />
        </g>

        <path
          d={ROUTE}
          fill="none"
          stroke="#ffc400"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="1 11"
        />

        {STOPS.map(([cx, cy]) => (
          <circle
            key={cx}
            cx={cx}
            cy={cy}
            r="6"
            fill="#0f1b2d"
            stroke="#ffc400"
            strokeWidth="3.5"
          />
        ))}

        <motion.g
          style={{ offsetPath: `path("${ROUTE}")`, offsetRotate: "0deg" }}
          initial={reduceMotion ? false : { offsetDistance: "0%" }}
          animate={{ offsetDistance: "76%" }}
          transition={{ duration: 2.2, ease: "easeInOut" }}
        >
          <circle r="15" fill="#ffc400" opacity="0.25" />
          <circle r="8" fill="#ffc400" stroke="#0f1b2d" strokeWidth="3" />
        </motion.g>
      </svg>
    </div>
  );
}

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

      <MapBanner />

      <div className="relative -mt-12 flex flex-col gap-3 px-4 sm:-mt-14 sm:flex-row sm:items-start sm:gap-5 sm:px-6">
        <div className="relative w-fit shrink-0">
          <Avatar className="size-24 rounded-3xl ring-4 ring-background after:rounded-3xl sm:size-28">
            {user.avatarUrl && (
              <AvatarImage
                src={user.avatarUrl}
                alt="Votre photo de profil"
                className="rounded-3xl"
              />
            )}
            <AvatarFallback className="rounded-3xl bg-brand text-3xl font-semibold text-brand-foreground">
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
            className="absolute -right-2 -bottom-2 flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-background transition-transform outline-none hover:scale-110 focus-visible:ring-ring disabled:opacity-70 motion-reduce:transition-none"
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
