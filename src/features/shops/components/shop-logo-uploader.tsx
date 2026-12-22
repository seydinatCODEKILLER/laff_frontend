"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImageUploader } from "@/components/shared/image-uploader";
import { getErrorMessage } from "@/lib/api/errors";
import { useUploadShopLogo } from "../queries";
import type { Shop } from "../types";

export function ShopLogoUploader({ shop, canEdit }: { shop: Shop; canEdit: boolean }) {
  const router = useRouter();
  const upload = useUploadShopLogo();

  return (
    <ImageUploader
      title="Logo"
      description={
        canEdit ? "JPEG, PNG ou WebP, 5 Mo maximum." : "Seul le propriétaire peut modifier le logo."
      }
      addLabel="Ajouter un logo"
      changeLabel="Changer le logo"
      imageUrl={shop.logoUrl}
      alt={`Logo de ${shop.name}`}
      fallback={shop.name.slice(0, 2).toUpperCase()}
      disabled={!canEdit}
      pending={upload.isPending}
      error={upload.error ? getErrorMessage(upload.error) : null}
      onSelect={(file) =>
        upload.mutate(
          { shopId: shop.id, file },
          {
            onSuccess: () => {
              toast.success("Logo mis à jour");
              router.refresh();
            },
          },
        )
      }
    />
  );
}
