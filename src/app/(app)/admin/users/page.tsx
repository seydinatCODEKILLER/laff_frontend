import { Users } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { ROLES, type Role } from "@/config/roles";
import { UserFilters } from "@/features/admin/components/user-filters";
import { UserRow } from "@/features/admin/components/user-row";
import { usersHref } from "@/features/admin/links";
import { getUsers, USERS_PER_PAGE } from "@/features/admin/server";
import type { UserStatus } from "@/features/admin/types";
import { DeliveriesPagination } from "@/features/deliveries/components/deliveries-pagination";
import { requireSession } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Comptes" };

interface SearchParams {
  q?: string;
  role?: string;
  status?: string;
  page?: string;
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const filters = {
    q: params.q?.trim().slice(0, 100) || undefined,
    role: ROLES.find((role): role is Role => role === params.role),
    status: (["active", "suspended"] as const).find((s): s is UserStatus => s === params.status),
  };
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const [{ users, total }, session] = await Promise.all([
    getUsers({ ...filters, page }),
    requireSession(),
  ]);
  const filtered = Boolean(filters.q || filters.role || filters.status);

  return (
    <>
      <PageHeader
        title="Comptes"
        description={`${total} ${total > 1 ? "comptes" : "compte"}${filtered ? " correspondent aux filtres" : " sur la plateforme"}. Un compte suspendu ne peut plus se connecter.`}
      />
      <UserFilters filters={filters} />
      {users.length === 0 ? (
        <EmptyState
          icon={Users}
          title={filtered ? "Aucun compte ne correspond" : "Aucun compte"}
          description={filtered ? "Essayez un autre nom ou retirez un filtre." : undefined}
        />
      ) : (
        <>
          <ul className="space-y-3">
            {users.map((user) => (
              <li key={user.id}>
                <UserRow user={user} isSelf={user.id === session.id} />
              </li>
            ))}
          </ul>
          <DeliveriesPagination
            page={page}
            total={total}
            perPage={USERS_PER_PAGE}
            hrefFor={(target) => usersHref({ ...filters, page: target })}
          />
        </>
      )}
    </>
  );
}