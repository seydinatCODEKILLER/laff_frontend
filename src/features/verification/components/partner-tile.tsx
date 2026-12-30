import { Building2, Store, Truck, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PartnerType } from "../types";

const CONFIG: Record<PartnerType, { icon: LucideIcon; tone: string }> = {
  SHOP: { icon: Store, tone: "bg-amber-500/10 text-amber-700 dark:text-amber-400" },
  COURIER: { icon: Truck, tone: "bg-sky-500/10 text-sky-700 dark:text-sky-400" },
  COMPANY: { icon: Building2, tone: "bg-violet-500/10 text-violet-700 dark:text-violet-400" },
};

export function PartnerTile({ type, className }: { type: PartnerType; className?: string }) {
  const { icon: Icon, tone } = CONFIG[type];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-12 shrink-0 items-center justify-center rounded-full [&>svg]:size-5",
        tone,
        className,
      )}
    >
      <Icon />
    </span>
  );
}
