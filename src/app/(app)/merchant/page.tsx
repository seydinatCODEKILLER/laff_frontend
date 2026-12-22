import { redirect } from "next/navigation";
import { ROUTES } from "@/config/routes";

export default function MerchantHomePage() {
  redirect(`${ROUTES.merchant}/shops`);
}
