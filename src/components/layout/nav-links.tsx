"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";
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
  const id = useId();
  const reduceMotion = useReducedMotion();
  const items = [...NAVIGATION[role]];
  if (!items.some((item) => item.href === ACCOUNT_NAV.href)) items.push(ACCOUNT_NAV);
  const spring = reduceMotion
    ? { duration: 0 }
    : ({ type: "spring", stiffness: 500, damping: 40 } as const);

  return (
    <nav aria-label="Navigation principale" className="space-y-1">
      {items.map(({ href, label, icon: Icon }) => {
        const exact = href === ROLE_HOME[role];
        const active = exact
          ? pathname === href
          : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
              active
                ? "text-sidebar-foreground"
                : "text-sidebar-foreground/65 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
            )}
          >
            {active && (
              <>
                <motion.span
                  layoutId={`${id}-bg`}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-lg bg-sidebar-accent"
                  transition={spring}
                />
                <motion.span
                  layoutId={`${id}-bar`}
                  aria-hidden="true"
                  className="absolute inset-y-2.5 left-0 w-1 rounded-r-full bg-sidebar-primary"
                  transition={spring}
                />
              </>
            )}
            <Icon
              className={cn("relative size-4.5 shrink-0", active && "text-sidebar-primary")}
              aria-hidden
            />
            <span className="relative">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
