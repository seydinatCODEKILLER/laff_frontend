"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { FormError } from "@/components/shared/form-error";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useCountdown } from "@/hooks/use-countdown";
import { asApiError } from "@/lib/api/errors";
import { useSendEmailCode, useVerifyEmail } from "../queries";

interface EmailVerificationCardProps {
  email: string | null;
  verified: boolean;
}

const RESEND_DELAY_S = 60;

export function EmailVerificationCard({ email, verified }: EmailVerificationCardProps) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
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
        <CardTitle>Adresse e-mail</CardTitle>
        <CardDescription>
          {email
            ? "Une adresse vérifiée permet de réinitialiser votre mot de passe et de recevoir les notifications."
            : "Ajoutez une adresse e-mail dans vos informations pour pouvoir la vérifier."}
        </CardDescription>
      </CardHeader>

      {email && (
        <CardContent className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-secondary/70 px-4 py-3">
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background">
                <Mail className="size-4" aria-hidden="true" />
              </span>
              <span className="truncate font-medium">{email}</span>
            </span>
            {verified ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
                <Check className="size-3.5" aria-hidden="true" />
                Vérifiée
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-brand/30 px-2.5 py-1 text-xs font-medium">
                Non vérifiée
              </span>
            )}
          </div>

          {!verified && (
            <>
              <FormError error={error} />

              <AnimatePresence initial={false}>
                {codeSent && (
                  <motion.form
                    key="code"
                    initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.2 }}
                    className="overflow-hidden"
                    onSubmit={(event) => {
                      event.preventDefault();
                      verifyCode();
                    }}
                  >
                    <label htmlFor="email-code" className="text-sm font-medium">
                      Code à 6 chiffres
                    </label>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Saisissez le code reçu à cette adresse.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3 pb-1">
                      <Input
                        id="email-code"
                        placeholder="······"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        autoFocus
                        maxLength={6}
                        value={code}
                        onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
                        className="h-12 w-full max-w-52 pl-[0.35em] text-center font-heading text-2xl font-bold tracking-[0.35em] placeholder:tracking-[0.35em] md:text-2xl"
                      />
                      <Button
                        type="submit"
                        size="xl"
                        disabled={code.length !== 6 || verify.isPending}
                      >
                        {verify.isPending ? "Vérification…" : "Vérifier"}
                      </Button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              <Button
                type="button"
                variant={codeSent ? "ghost" : "default"}
                size={codeSent ? "default" : "lg"}
                disabled={send.isPending || cooldown.isActive}
                onClick={sendCode}
              >
                {send.isPending
                  ? "Envoi…"
                  : cooldown.isActive
                    ? `Renvoyer le code (${cooldown.remaining} s)`
                    : codeSent
                      ? "Renvoyer le code"
                      : "Envoyer un code de vérification"}
              </Button>
            </>
          )}
        </CardContent>
      )}
    </Card>
  );
}
