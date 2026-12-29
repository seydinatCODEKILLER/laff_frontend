"use client";

import { Send } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/api/errors";
import { useInviteCourier } from "../queries";
import { COMPANY_PHONE } from "../types";

export function InviteForm({ companyId }: { companyId: string }) {
  const [phone, setPhone] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const invite = useInviteCourier();
  const id = useId();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const clean = phone.replace(/\s/g, "");
    setSentTo(null);
    if (!COMPANY_PHONE.test(clean)) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    invite.mutate(
      { id: companyId, phone: clean },
      {
        onSuccess: () => {
          setSentTo(clean);
          setPhone("");
        },
      },
    );
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6"
    >
      <label htmlFor={id} className="font-heading text-lg font-bold font-stretch-94%">
        Inviter un livreur
      </label>
      <p className="mt-1 text-sm text-muted-foreground">
        Entrez le numéro avec lequel il s&apos;est inscrit sur LAFF. Il verra votre invitation dans
        son espace livreur.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Input
          id={id}
          type="tel"
          inputMode="tel"
          placeholder="+221771234567"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          aria-invalid={invalid}
          className="sm:max-w-xs"
        />
        <Button type="submit" variant="brand" disabled={invite.isPending}>
          <Send className="size-4" aria-hidden />
          {invite.isPending ? "Envoi…" : "Inviter"}
        </Button>
      </div>
      {invalid && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          Numéro au format +221 suivi de 9 chiffres.
        </p>
      )}
      {invite.error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {getErrorMessage(invite.error)}
        </p>
      )}
      {sentTo && (
        <p role="status" className="mt-2 text-sm text-success">
          Invitation envoyée au {sentTo}.
        </p>
      )}
    </form>
  );
}
