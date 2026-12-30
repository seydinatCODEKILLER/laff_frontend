"use client";

import { Building2, Phone } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/api/errors";
import { useCreateCompany, useUpdateCompany } from "../queries";
import { COMPANY_PHONE } from "../types";

interface CompanyFormProps {
  /** Absent à la création */
  company?: { id: string; name: string; phone: string };
}

const INPUT =
  "h-13 rounded-xl border-transparent bg-muted/60 pl-11 shadow-none focus-visible:bg-card mt-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0 placeholder:text-muted-foreground";
const ICON = "pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground";

export function CompanyForm({ company }: CompanyFormProps) {
  const [name, setName] = useState(company?.name ?? "");
  const [phone, setPhone] = useState(company?.phone ?? "");
  const [touched, setTouched] = useState(false);
  const create = useCreateCompany();
  const update = useUpdateCompany();
  const nameId = useId();
  const phoneId = useId();

  const cleanPhone = phone.replace(/\s/g, "");
  const nameError = name.trim() ? null : "Indiquez le nom de la société.";
  const phoneError = COMPANY_PHONE.test(cleanPhone)
    ? null
    : "Numéro au format +221 suivi de 9 chiffres, par exemple +221771234567.";
  const mutation = company ? update : create;
  const changed = !company || name.trim() !== company.name || cleanPhone !== company.phone;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (nameError || phoneError) return;
    const input = { name: name.trim(), phone: cleanPhone };
    if (company) update.mutate({ id: company.id, ...input });
    else create.mutate(input);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor={nameId} className="text-sm font-medium">
          Nom de la société
        </label>
        <div className="relative">
          <Building2 className={ICON} aria-hidden />
          <Input
            id={nameId}
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={touched && !!nameError}
            placeholder="Nom de la société"
            className={INPUT}
          />
        </div>
        {touched && nameError && <p className="text-sm text-destructive">{nameError}</p>}
      </div>

      <div className="space-y-1.5">
        <label htmlFor={phoneId} className="text-sm font-medium">
          Téléphone
        </label>
        <div className="relative">
          <Phone className={ICON} aria-hidden />
          <Input
            id={phoneId}
            type="tel"
            inputMode="tel"
            placeholder="+221771234567"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            aria-invalid={touched && !!phoneError}
            className={INPUT}
          />
        </div>
        {touched && phoneError && <p className="text-sm text-destructive">{phoneError}</p>}
      </div>

      {mutation.error && (
        <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {getErrorMessage(mutation.error)}
        </p>
      )}
      {update.isSuccess && !changed && (
        <p role="status" className="rounded-xl bg-success/10 p-3 text-sm text-success">
          Informations enregistrées.
        </p>
      )}

      <Button
        type="submit"
        variant="brand"
        size="lg"
        className="h-12 w-full rounded-xl"
        disabled={mutation.isPending || !changed}
      >
        {mutation.isPending ? "Enregistrement…" : company ? "Enregistrer" : "Créer la société"}
      </Button>
    </form>
  );
}