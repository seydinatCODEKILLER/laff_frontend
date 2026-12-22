"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormError } from "@/components/shared/form-error";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { asApiError } from "@/lib/api/errors";
import { diffShop } from "../diff";
import { useUpdateShop } from "../queries";
import { shopSchema, type ShopValues } from "../schemas";
import type { Shop } from "../types";

interface ShopFormProps {
  shop: Shop;
  readOnly?: boolean;
}

export function ShopForm({ shop, readOnly = false }: ShopFormProps) {
  const router = useRouter();
  const update = useUpdateShop();
  const reduceMotion = useReducedMotion();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(shopSchema),
    defaultValues: { name: shop.name, phone: shop.phone },
  });

  function onSubmit(values: ShopValues) {
    const changes = diffShop(shop, values);
    if (Object.keys(changes).length === 0) {
      toast.info("Aucune modification à enregistrer");
      return;
    }
    update.mutate(
      { shopId: shop.id, changes },
      {
        onSuccess: (updated) => {
          reset({ name: updated.name, phone: updated.phone });
          toast.success("Boutique mise à jour");
          router.refresh();
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <FormError error={asApiError(update.error)} />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Nom de la boutique" htmlFor="name" error={errors.name?.message}>
          <Input
            id="name"
            className="h-10 px-3"
            disabled={readOnly}
            aria-invalid={!!errors.name}
            {...register("name")}
          />
        </FormField>
        <FormField
          label="Téléphone"
          htmlFor="phone"
          error={errors.phone?.message}
          hint="Exemple : 77 123 45 67"
        >
          <Input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="h-10 px-3"
            disabled={readOnly}
            aria-invalid={!!errors.phone}
            {...register("phone")}
          />
        </FormField>
      </div>
      {readOnly && (
        <p className="text-sm text-muted-foreground">
          Seul le propriétaire peut modifier ces informations.
        </p>
      )}

      <AnimatePresence>
        {isDirty && !readOnly && (
          <motion.div
            role="region"
            aria-label="Enregistrer les modifications"
            initial={reduceMotion ? false : { y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { y: 24, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
            className="fixed bottom-5 left-1/2 z-20 w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 md:left-[calc(50%+8rem)]"
          >
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-primary py-2.5 pr-2.5 pl-5 text-primary-foreground shadow-[0_18px_40px_-12px_rgba(15,27,45,0.6)]">
              <p className="text-sm font-medium">
                <span className="sm:hidden">Non enregistré</span>
                <span className="hidden sm:inline">Modifications non enregistrées</span>
              </p>
              <div className="flex gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  className="text-primary-foreground hover:bg-white/10 hover:text-primary-foreground"
                  onClick={() => reset()}
                  disabled={update.isPending}
                >
                  Annuler
                </Button>
                <Button type="submit" variant="brand" size="lg" disabled={update.isPending}>
                  {update.isPending ? "Enregistrement…" : "Enregistrer"}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}