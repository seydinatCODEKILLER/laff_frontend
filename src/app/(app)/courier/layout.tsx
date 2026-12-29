import { CourierOnboarding } from "@/features/courier/components/courier-onboarding";
import { getCourier } from "@/features/courier/server";
import { requireRole } from "@/lib/auth/guards";

export default async function CourierLayout({ children }: { children: React.ReactNode }) {
  await requireRole("COURIER");
  const courier = await getCourier();
  if (!courier) return <CourierOnboarding />;
  return children;
}
