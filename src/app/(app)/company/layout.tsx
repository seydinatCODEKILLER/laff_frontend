import { requireRole } from "@/lib/auth/guards";

export default async function CompanyLayout({ children }: { children: React.ReactNode }) {
  await requireRole("DELIVERY_COMPANY");
  return children;
}
