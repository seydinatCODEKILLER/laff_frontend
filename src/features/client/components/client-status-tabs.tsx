import Link from "next/link";
import { FILTER_STATUSES, STATUS_LABELS, type DeliveryStatus } from "@/features/deliveries";
import { cn } from "@/lib/utils";
import { clientPaths } from "../paths";

/** Filtres de « mes livraisons », dans l'ordre du parcours d'une livraison. */
export function ClientStatusTabs({ active }: { active?: DeliveryStatus }) {
  const items: { label: string; href: string; current: boolean }[] = [
    { label: "Toutes", href: clientPaths.list(), current: !active },
    ...FILTER_STATUSES.map((status) => ({
      label: STATUS_LABELS[status],
      href: clientPaths.list({ status }),
      current: active === status,
    })),
  ];

  return (
    <nav
      aria-label="Filtrer par statut"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:px-1"
    >
      {items.map(({ label, href, current }) => (
        <Link
          key={href}
          href={href}
          aria-current={current ? "page" : undefined}
          className={cn(
            "shrink-0 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
            current
              ? "bg-foreground text-background"
              : "bg-card text-muted-foreground shadow-sm shadow-foreground/5 hover:text-foreground",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
