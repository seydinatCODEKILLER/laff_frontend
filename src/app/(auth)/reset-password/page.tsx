import type { Metadata } from "next";
import { PasswordRecovery } from "@/features/auth";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

export default function ResetPasswordPage() {
  return <PasswordRecovery initialStep="reset" />;
}
