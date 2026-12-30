import { Search } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROLES, ROLE_LABELS } from "@/config/roles";
import { cn } from "@/lib/utils";
import { usersHref } from "../links";
import type { UserFilters as Filters, UserStatus } from "../types";

const STATUSES: { value: UserStatus | undefined; label: string }[] = [
  { value: undefined, label: "Tous" },
  { value: "active", label: "Actifs" },
  { value: "suspended", label: "Suspendus" },
];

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
      aria-current={current ? "page" : undefined}
      className={cn(
        "shrink-0 rounded-full px-3 py-1 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        current
          ? "bg-primary text-primary-foreground"
          : "bg-muted text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}

/** Tout passe par l'adresse : la recherche fonctionne sans JavaScript et se partage par lien */
export function UserFilters({ filters }: { filters: Filters }) {
  const { q, role, status } = filters;
  return (
    <div className="mb-5 space-y-3">
      <form action="/admin/users" role="search" className="flex gap-2">
        <div className="relative max-w-md flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            name="q"
            defaultValue={q}
            maxLength={100}
            placeholder="Nom, téléphone ou e-mail"
            aria-label="Rechercher un compte"
            className="pl-9"
          />
        </div>
        {role && <input type="hidden" name="role" value={role} />}
        {status && <input type="hidden" name="status" value={status} />}
        <Button type="submit" variant="brand">
          Rechercher
        </Button>
        {q && (
          <Link
            href={usersHref({ role, status })}
            className="inline-flex items-center px-2 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Effacer
          </Link>
        )}
      </form>

      <nav
        aria-label="Filtrer par rôle"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0"
      >
        <Chip href={usersHref({ q, status })} current={!role}>
          Tous les rôles
        </Chip>
        {ROLES.map((value) => (
          <Chip key={value} href={usersHref({ q, status, role: value })} current={role === value}>
            {ROLE_LABELS[value]}
          </Chip>
        ))}
      </nav>

      <nav aria-label="Filtrer par état" className="flex gap-2">
        {STATUSES.map((item) => (
          <Chip
            key={item.label}
            href={usersHref({ q, role, status: item.value })}
            current={status === item.value}
          >
            {item.label}
          </Chip>
        ))}
      </nav>
    </div>
  );
}