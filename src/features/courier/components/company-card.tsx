"use client";

import { Phone } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/errors";
import { useLeaveCompany } from "../queries";

export function CompanyCard({ company }: { company: { name: string; phone: string } }) {
  const [open, setOpen] = useState(false);
  const leave = useLeaveCompany();

  return (
    <section className="rounded-3xl bg-sidebar p-6 text-center text-sidebar-foreground">
      <span
        aria-hidden
        className="mx-auto flex size-20 items-center justify-center rounded-full bg-sidebar-primary font-heading text-3xl font-bold text-sidebar-primary-foreground ring-8 ring-sidebar-foreground/5"
      >
        {company.name.charAt(0).toUpperCase()}
      </span>
      <p className="mt-5 text-sm text-sidebar-foreground/60">Vous travaillez pour</p>
      <p className="wrap-break-word font-heading text-2xl font-bold">{company.name}</p>

      <a
        href={`tel:${company.phone}`}
        className="mt-5 flex min-h-11 items-center justify-center gap-2 rounded-full bg-sidebar-foreground/10 px-4 text-sm font-medium outline-none hover:bg-sidebar-foreground/15 focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Phone className="size-4" aria-hidden />
        {company.phone}
      </a>
      <Button
        variant="ghost"
        className="mt-2 w-full rounded-full text-sidebar-foreground/60 hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground"
        onClick={() => setOpen(true)}
      >
        Quitter la société
      </Button>

      {leave.error && !open && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {getErrorMessage(leave.error)}
        </p>
      )}

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`Quitter ${company.name} ?`}
        description="Vous repasserez livreur indépendant et hors ligne. Vos missions en cours doivent être terminées."
        confirmLabel="Quitter la société"
        pending={leave.isPending}
        onConfirm={() => leave.mutate(undefined, { onSettled: () => setOpen(false) })}
      />
    </section>
  );
}