// src/features/deliveries/admin/components/assign-button.tsx
"use client";

import { UserPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AssignSheet } from "./assign-sheet";

interface AssignButtonProps {
  deliveryId: string;
  reference: string;
  /** Zone de collecte : c'est elle qui détermine les partenaires proposés */
  zoneName: string;
}

export function AssignButton(props: AssignButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="brand" className="w-full sm:w-auto" onClick={() => setOpen(true)}>
        <UserPlus aria-hidden />
        Attribuer
      </Button>
      <AssignSheet {...props} open={open} onOpenChange={setOpen} />
    </>
  );
}