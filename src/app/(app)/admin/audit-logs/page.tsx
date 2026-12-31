import { ScrollText } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { AuditFilters } from "@/features/audit/components/audit-filters";
import { AuditLogRow } from "@/features/audit/components/audit-log-row";
import { auditLogsHref } from "@/features/audit/links";
import { AUDIT_FILTER_ACTIONS } from "@/features/audit/labels";
import { getAuditLogs, AUDIT_PER_PAGE } from "@/features/audit/server";
import type { AuditAction } from "@/features/audit/types";
import { DeliveriesPagination } from "@/features/deliveries/components/deliveries-pagination";

export const metadata: Metadata = { title: "Journal" };

interface SearchParams {
  q?: string;
  action?: string;
  page?: string;
}

const day = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Africa/Dakar",
});

export default async function AdminAuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const filters = {
    q: params.q?.trim().slice(0, 100) || undefined,
    action: AUDIT_FILTER_ACTIONS.find((action): action is AuditAction => action === params.action),
  };
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const { logs, total } = await getAuditLogs({ ...filters, page });
  const filtered = Boolean(filters.q || filters.action);
  const days = new Map<string, typeof logs>();
  for (const log of logs) {
    const key = day.format(new Date(log.createdAt));
    days.set(key, [...(days.get(key) ?? []), log]);
  }

  return (
    <>
      <PageHeader
        title="Journal"
        description={`${total} ${total > 1 ? "entrées" : "entrée"}${filtered ? " correspondent aux filtres" : " au total"}. Chaque opération sensible y est conservée, même si la ressource concernée disparaît ensuite.`}
      />
      <AuditFilters filters={filters} />
      {logs.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title={filtered ? "Aucune entrée ne correspond" : "Journal vide"}
          description={
            filtered
              ? "Essayez un autre terme ou retirez le filtre d'action."
              : "Les validations de partenaires, modifications de tarifs, annulations et incidents apparaîtront ici."
          }
        />
      ) : (
        <>
          <div className="space-y-8">
            {[...days].map(([label, entries]) => (
              <section key={label}>
                <h2 className="mb-3 font-heading text-lg font-bold first-letter:uppercase">
                  {label}
                </h2>
                <ol className="space-y-3">
                  {entries.map((log, index) => (
                    <li key={log.id} className="relative">
                      {index < entries.length - 1 && (
                        <span
                          aria-hidden
                          className="absolute top-10 -bottom-3 left-5 border-l-2 border-dashed border-brand/60"
                        />
                      )}
                      <AuditLogRow log={log} />
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
          <DeliveriesPagination
            page={page}
            total={total}
            perPage={AUDIT_PER_PAGE}
            hrefFor={(target) => auditLogsHref({ ...filters, page: target })}
          />
        </>
      )}
    </>
  );
}
