import { requireRole } from "@/lib/auth/guards";

export default async function CourierLayout({ children }: { children: React.ReactNode }) {
  await requireRole("COURIER");
  return children;
}
