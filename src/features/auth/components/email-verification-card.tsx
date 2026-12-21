"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { FormError } from "@/components/shared/form-error";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { asApiError } from "@/lib/api/errors";
import { useCountdown } from "@/hooks/use-countdown";
import { useSendEmailCode, useVerifyEmail } from "../queries";

interface EmailVerificationCardProps {
  email: string | null;
  verified: boolean;
}

const RESEND_DELAY_S = 60;

export function EmailVerificationCard({ email, verified }: EmailVerificationCardProps) {
  const router = useRouter();
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState("");
  const cooldown = useCountdown(RESEND_DELAY_S);
  const send = useSendEmailCode();
  const verify = useVerifyEmail();
  const error = asApiError(send.error ?? verify.error);

  function sendCode() {
    verify.reset();
    send.mutate(undefined, {
      onSuccess: () => {
        setCodeSent(true);
        cooldown.start();
        toast.success("Code envoyé. Vérifiez votre boîte de réception.");
      },
    });
  }

  function verifyCode() {
    send.reset();
    verify.mutate(code, {
      onSuccess: () => {
        toast.success("Adresse e-mail vérifiée");
        setCode("");
        setCodeSent(false);
        router.refresh();
      },
    });
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Adresse e-mail</CardTitle>
          {email && (
            <Badge variant={verified ? "default" : "secondary"}>
              {verified ? "Vérifiée" : "Non vérifiée"}
            </Badge>
          )}
        </div>
        <CardDescription>
          {email
            ? "Une adresse vérifiée permet de réinitialiser votre mot de passe et de recevoir les notifications."
            : "Ajoutez une adresse e-mail dans vos informations pour pouvoir la vérifier."}
        </CardDescription>
      </CardHeader>
      {email && !verified && (
        <CardContent className="space-y-4">
          <p className="text-sm">
            <span className="text-muted-foreground">Adresse :</span>{" "}
            <span className="font-medium">{email}</span>
          </p>
          <FormError error={error} />

          {codeSent && (
            <form
              className="flex flex-wrap items-center gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                verifyCode();
              }}
            >
              <Input
                aria-label="Code à 6 chiffres"
                placeholder="123456"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
                className="w-36"
              />
              <Button type="submit" disabled={code.length !== 6 || verify.isPending}>
                {verify.isPending ? "Vérification…" : "Vérifier"}
              </Button>
            </form>
          )}

          <Button
            type="button"
            variant={codeSent ? "ghost" : "default"}
            disabled={code.length !== 6 || verify.isPending}
            onClick={sendCode}
          >
            {send.isPending
              ? "Envoi…"
              : cooldown.isActive
                ? `Renvoyer (${cooldown.remaining}s)`
                : codeSent
                  ? "Renvoyer le code"
                  : "Envoyer un code de vérification"}
          </Button>
        </CardContent>
      )}
    </Card>
  );
}
