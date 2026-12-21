import { redirect } from "next/navigation";
import { ROUTES } from "@/config/routes";

export default function VerifyEmailPage() {
  redirect(ROUTES.account);
}
