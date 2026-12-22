"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";

export function ShopNav({ shopId }: { shopId: string }) {
  const pathname = usePathname();
  const base = `${ROUTES.merchant}/shops/${shopId}`;
  const items = [
    { label: "Informations", href: base, exact: true },
    { label: "Points de collecte", href: `${base}/pickup-points`, exact: false },
  ];

  return (
    <nav aria-label="Sections de la boutique" className="mb-6 flex gap-1 overflow-x-auto border-b">
      {items.map(({ label, href, exact }) => {
        const active = exact
          ? pathname === href
          : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors",
              active
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
