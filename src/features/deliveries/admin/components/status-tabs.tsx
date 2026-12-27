// src/features/deliveries/admin/components/status-tabs.tsx
import Link from "next/link";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";
import { DeliveryStatus } from "../../types";

export const ADMIN_TABS: { label: string; value: DeliveryStatus | "all" }[] = [
  { label: "À attribuer", value: "CONFIRMED" },
  { label: "Incidents", value: "INCIDENT" },
  { label: "Assignées", value: "ASSIGNED" },
  { label: "Collectées", value: "PICKED_UP" },
  { label: "En route", value: "IN_TRANSIT" },
  { label: "Livrées", value: "DELIVERED" },
  { label: "Annulées", value: "CANCELLED" },
  { label: "Toutes", value: "all" },
];

export const adminDeliveriesHref = (value: string, page = 1) =>
  `${ROUTES.admin}/deliveries?status=${value}${page > 1 ? `&page=${page}` : ""}`;

export function AdminStatusTabs({ active }: { active: DeliveryStatus | "all" }) {
  return (
    <nav
      aria-label="Filtrer par statut"
      className="-mx-4 mb-5 flex gap-1.5 overflow-x-auto px-4 pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden md:mx-0 md:px-0"
    >
      {ADMIN_TABS.map(({ label, value }) => {
        const current = value === active;
        return (
          <Link
            key={value}
            href={adminDeliveriesHref(value)}
            aria-current={current ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
              current
                ? "bg-brand text-brand-foreground shadow-sm shadow-brand/25"
                : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}