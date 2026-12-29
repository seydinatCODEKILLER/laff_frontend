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
    <section className="rounded-[2rem] bg-sidebar p-6 text-sidebar-foreground">
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-sidebar-primary font-heading text-xl font-bold text-sidebar-primary-foreground"
        >
          {company.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-sidebar-foreground/60">Vous travaillez pour</p>
          <p className="truncate font-heading text-xl font-bold">{company.name}</p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <a
          href={`tel:${company.phone}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sidebar-foreground/10 px-4 text-sm font-medium outline-none hover:bg-sidebar-foreground/15 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Phone className="size-4" aria-hidden />
          {company.phone}
        </a>
        <Button
          variant="ghost"
          className="rounded-full text-sidebar-foreground/70 hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground"
          onClick={() => setOpen(true)}
        >
          Quitter
        </Button>
      </div>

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