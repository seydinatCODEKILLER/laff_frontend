import { Building2, Store, Truck, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PartnerType } from "../types";

const ICONS: Record<PartnerType, LucideIcon> = {
  SHOP: Store,
  COURIER: Truck,
  COMPANY: Building2,
};

export function PartnerTile({ type, className }: { type: PartnerType; className?: string }) {
  const Icon = ICONS[type];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand/15 [&>svg]:size-5",
        className,
      )}
    >
      <Icon />
    </span>
  );
}
