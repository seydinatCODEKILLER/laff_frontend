"use client";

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

  if (step === "request") {
    return (
      <ForgotPasswordForm
        onSent={(value) => {
          setEmail(value);
          setStep("reset");
          toast.success("Si ce compte existe, un code vient d'être envoyé.");
        }}
        onHaveCode={() => setStep("reset")}
      />
    );
  }
  return <ResetPasswordForm defaultEmail={email} onBack={() => setStep("request")} />;
}
