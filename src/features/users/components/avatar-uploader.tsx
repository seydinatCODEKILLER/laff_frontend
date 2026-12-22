"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImageUploader } from "@/components/shared/image-uploader";
import { getErrorMessage } from "@/lib/api/errors";
import type { SessionUser } from "@/lib/auth/types";
import { useUploadAvatar } from "../queries";

export function AvatarUploader({ user }: { user: SessionUser }) {
  const router = useRouter();
  const upload = useUploadAvatar();
  const initials = `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();

  return (
    <ImageUploader
      title="Photo de profil"
      description="JPEG, PNG ou WebP, 5 Mo maximum."
      imageUrl={user.avatarUrl}
      alt="Votre photo de profil"
      fallback={initials}
      pending={upload.isPending}
      error={upload.error ? getErrorMessage(upload.error) : null}
      onSelect={(file) =>
        upload.mutate(file, {
          onSuccess: () => {
            toast.success("Photo mise à jour");
            router.refresh();
          },
        })
      }
    />
  );
}
