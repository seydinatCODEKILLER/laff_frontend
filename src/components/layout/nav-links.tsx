"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ACCOUNT_NAV, NAVIGATION } from "@/config/navigation";
import type { Role } from "@/config/roles";
import { ROLE_HOME } from "@/config/routes";
import { cn } from "@/lib/utils";

interface NavLinksProps {
  role: Role;
  onNavigate?: () => void;
}

export function NavLinks({ role, onNavigate }: NavLinksProps) {
  const pathname = usePathname();
  const items = [...NAVIGATION[role]];
  if (!items.some((item) => item.href === ACCOUNT_NAV.href)) items.push(ACCOUNT_NAV);

  return (
    <nav aria-label="Navigation principale" className="space-y-1">
      {items.map(({ href, label, icon: Icon }) => {
        const exact = href === ROLE_HOME[role];
        const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}