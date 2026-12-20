import { requireRole } from "@/lib/auth/guards";

export default async function MerchantLayout({ children }: { children: React.ReactNode }) {
  await requireRole("MERCHANT");
  return children;
}
