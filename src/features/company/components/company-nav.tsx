"use client";

import {
  ChartColumn,
  FileCheck,
  Inbox,
  MapPinned,
  Route,
  Settings,
  Truck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";

export function CompanyNav({ companyId }: { companyId: string }) {
  const pathname = usePathname();
  const base = `${ROUTES.company}/${companyId}`;
  const items = [
    { label: "Propositions", href: base, exact: true, icon: Inbox },
    { label: "Équipe", href: `${base}/team`, icon: Users },
    { label: "Livraisons", href: `${base}/deliveries`, icon: Truck },
    { label: "Tournées", href: `${base}/tours`, icon: Route },
    { label: "Statistiques", href: `${base}/stats`, icon: ChartColumn },
    { label: "Zones", href: `${base}/zones`, icon: MapPinned },
    { label: "Documents", href: `${base}/documents`, icon: FileCheck },
    { label: "Informations", href: `${base}/settings`, icon: Settings },
  ];

  return (
    <nav
      aria-label="Société"
      className="-mx-4 my-6 flex gap-1 overflow-x-auto border-b px-4 md:mx-0 md:px-0"
    >
      {items.map(({ label, href, exact, icon: Icon }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:bg-muted",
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
