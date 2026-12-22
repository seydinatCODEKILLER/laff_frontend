"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { toast } from "sonner";
import { ForgotPasswordForm } from "./forgot-password-form";
import { ResetPasswordForm } from "./reset-password-form";

export function PasswordRecovery({
  initialStep = "request",
}: {
  initialStep?: "request" | "reset";
}) {
  const [step, setStep] = useState(initialStep);
  const [email, setEmail] = useState("");
  const reduceMotion = useReducedMotion();
  const offset = reduceMotion ? 0 : 28;
  const dir = step === "reset" ? 1 : -1;

  return (
    <AnimatePresence mode="wait" initial={false} custom={dir}>
      <motion.div
        key={step}
        custom={dir}
        variants={{
          enter: (d: number) => ({ x: d * offset, opacity: 0 }),
          center: { x: 0, opacity: 1 },
          exit: (d: number) => ({ x: -d * offset, opacity: 0 }),
        }}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
      >
        {step === "request" ? (
          <ForgotPasswordForm
            onSent={(value) => {
              setEmail(value);
              setStep("reset");
              toast.success("Si ce compte existe, un code vient d'être envoyé.");
            }}
            onHaveCode={() => {
              setEmail("");
              setStep("reset");
            }}
          />
        ) : (
          <ResetPasswordForm defaultEmail={email} onBack={() => setStep("request")} />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
