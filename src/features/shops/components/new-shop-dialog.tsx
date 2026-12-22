"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Store } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormError } from "@/components/shared/form-error";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/config/routes";
import { asApiError } from "@/lib/api/errors";
import { useCreateShop } from "../queries";
import { shopSchema, type ShopValues } from "../schemas";

interface NewShopButtonProps {
  variant?: "default" | "brand";
  children?: React.ReactNode;
}

/** Bouton qui ouvre la création de boutique dans une modale */
export function NewShopButton({ variant = "default", children }: NewShopButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant={variant} onClick={() => setOpen(true)}>
        <Plus aria-hidden />
        {children ?? "Nouvelle boutique"}
      </Button>
      {open && <CreateShopDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function CreateShopDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const create = useCreateShop();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(shopSchema),
    defaultValues: { name: "", phone: "" },
  });
  // create.isSuccess évite un second envoi pendant la redirection
  const busy = create.isPending || create.isSuccess;

  function onSubmit(values: ShopValues) {
    create.mutate(values, {
      onSuccess: (created) => {
        toast.success("Boutique créée");
        onClose();
        router.push(`${ROUTES.merchant}/shops/${created.id}`);
        router.refresh();
      },
    });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="gap-5 p-6 sm:max-w-md">
        <DialogHeader className="gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-brand/15">
            <Store className="size-5" aria-hidden />
          </span>
          <div className="space-y-1">
            <DialogTitle className="text-lg font-semibold">Nouvelle boutique</DialogTitle>
            <DialogDescription>
              Deux informations suffisent. LAFF vérifie ensuite votre boutique avant de
              l&apos;activer.
            </DialogDescription>
          </div>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <FormError error={asApiError(create.error)} />
          <FormField label="Nom de la boutique" htmlFor="shop-name" error={errors.name?.message}>
            <Input
              id="shop-name"
              className="h-10 px-3"
              autoComplete="organization"
              aria-invalid={!!errors.name}
              {...register("name")}
            />
          </FormField>
          <FormField
            label="Téléphone"
            htmlFor="shop-phone"
            error={errors.phone?.message}
            hint="Exemple : 77 123 45 67"
          >
            <Input
              id="shop-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              className="h-10 px-3"
              aria-invalid={!!errors.phone}
              {...register("phone")}
            />
          </FormField>
          <DialogFooter className="-mx-6 mt-2 -mb-6 px-6 py-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
              Annuler
            </Button>
            <Button type="submit" variant="brand" disabled={busy}>
              {busy ? "Création…" : "Créer la boutique"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
