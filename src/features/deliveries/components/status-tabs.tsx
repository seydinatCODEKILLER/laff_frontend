import Link from "next/link";
import { cn } from "@/lib/utils";
import { FILTER_STATUSES, STATUS_LABELS } from "../labels";
import { deliveryPaths } from "../paths";
import type { DeliveryStatus } from "../types";

export function StatusTabs({ shopId, active }: { shopId: string; active?: DeliveryStatus }) {
  const items: { label: string; href: string; current: boolean }[] = [
    { label: "Toutes", href: deliveryPaths.list(shopId), current: !active },
    ...FILTER_STATUSES.map((status) => ({
      label: STATUS_LABELS[status],
      href: `${deliveryPaths.list(shopId)}&status=${status}`,
      current: active === status,
    })),
  ];

  return (
    <nav
      aria-label="Filtrer par statut"
      className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0"
    >
      {items.map(({ label, href, current }) => (
        <Link
          key={href}
          href={href}
          aria-current={current ? "page" : undefined}
          className={cn(
            "shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
            current
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
