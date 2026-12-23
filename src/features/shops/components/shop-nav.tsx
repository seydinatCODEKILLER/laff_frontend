"use client";

import { FileCheck, Info, MapPin } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";

export function ShopNav({ shopId }: { shopId: string }) {
  const pathname = usePathname();
  const base = `${ROUTES.merchant}/shops/${shopId}`;
  const items = [
    { label: "Informations", href: base, exact: true, icon: Info },
    { label: "Points de collecte", href: `${base}/pickup-points`, exact: false, icon: MapPin },
    { label: "Documents", href: `${base}/documents`, exact: false, icon: FileCheck },
  ];

  return (
    <nav aria-label="Sections de la boutique" className="flex gap-1 overflow-x-auto border-b">
      {items.map(({ label, href, exact, icon: Icon }) => {
        const active = exact
          ? pathname === href
          : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors",
              active
                ? "border-brand text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
