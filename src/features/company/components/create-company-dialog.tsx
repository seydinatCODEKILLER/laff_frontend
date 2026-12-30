"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CompanyForm } from "./company-form";

export function CreateCompanyDialog({
  className,
  children,
}: {
  /** Apparence du bouton qui ouvre la fenêtre */
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className={className}
        onClick={() => setOpen(true)}
      >
        {children}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold">Nouvelle société</DialogTitle>
            <DialogDescription>
              Après la création, envoyez vos documents pour que LAFF valide votre société.
            </DialogDescription>
          </DialogHeader>
          <CompanyForm />
        </DialogContent>
      </Dialog>
    </>
  );
}
