"use client";

import { Building2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/errors";
import { useLeaveCompany } from "../queries";

export function CompanyCard({ company }: { company: { name: string; phone: string } }) {
  const [open, setOpen] = useState(false);
  const leave = useLeaveCompany();

  return (
    <section className="rounded-2xl bg-sidebar p-5 text-sidebar-foreground">
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground"
        >
          <Building2 className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-sidebar-foreground/60">Vous travaillez pour</p>
          <p className="truncate font-heading text-lg font-bold font-stretch-94%">
            {company.name}
          </p>
          <p className="text-sm text-sidebar-foreground/70">{company.phone}</p>
        </div>
        <Button
          variant="outline"
          className="bg-transparent text-sidebar-foreground"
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