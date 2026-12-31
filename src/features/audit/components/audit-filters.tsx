"use client";

import { motion, MotionConfig } from "framer-motion";
import { Search } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { AUDIT_ACTION_LABELS, AUDIT_FILTER_ACTIONS } from "../labels";
import { auditLogsHref } from "../links";
import type { AuditFilters as Filters } from "../types";

function Chip({
  href,
  current,
  children,
}: {
  href: string;
  current: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={current ? "page" : undefined}
      className={cn(
        "relative shrink-0 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        current
          ? "text-primary-foreground"
          : "bg-muted text-muted-foreground hover:text-foreground",
      )}
    >
      {current && (
        <motion.span layoutId="audit-chip" className="absolute inset-0 rounded-full bg-primary" />
      )}
      <span className="relative">{children}</span>
    </Link>
  );
}

export function AuditFilters({ filters }: { filters: Filters }) {
  const { q, action } = filters;

  return (
    <MotionConfig reducedMotion="user">
      <div className="mb-8 space-y-4 rounded-3xl bg-card p-4 ring-1 ring-foreground/10">
        <form action="/admin/audit-logs" role="search" className="flex flex-wrap gap-2">
          <div className="relative min-w-48 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            {/* key : vide le champ après « Effacer » */}
            <Input
              key={q ?? ""}
              type="search"
              name="q"
              defaultValue={q}
              maxLength={100}
              placeholder="Rechercher dans les descriptions"
              aria-label="Rechercher dans le journal"
              className="h-10 pl-9"
            />
          </div>
          {action && <input type="hidden" name="action" value={action} />}
          <Button type="submit" variant="brand" size="lg">
            Rechercher
          </Button>
          {q && (
            <Link
              href={auditLogsHref({ action })}
              className="inline-flex items-center px-2 text-sm underline underline-offset-4"
            >
              Effacer
            </Link>
          )}
        </form>

        <nav
          aria-label="Filtrer par action"
          className="flex scrollbar-none gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden"
        >
          <Chip href={auditLogsHref({ q })} current={!action}>
            Toutes
          </Chip>
          {AUDIT_FILTER_ACTIONS.map((value) => (
            <Chip key={value} href={auditLogsHref({ q, action: value })} current={action === value}>
              {AUDIT_ACTION_LABELS[value]}
            </Chip>
          ))}
        </nav>
      </div>
    </MotionConfig>
  );
}
