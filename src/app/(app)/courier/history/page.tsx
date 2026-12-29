import { History } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { ROUTES } from "@/config/routes";
import { HistoryRow } from "@/features/courier/components/history-row";
import { getHistory, HISTORY_PER_PAGE } from "@/features/courier/server";
import { DeliveriesPagination } from "@/features/deliveries/components/deliveries-pagination";

export const metadata: Metadata = { title: "Historique" };

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const { items, total } = await getHistory(page);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader title="Historique" description="Vos livraisons terminées et annulées." />
      {items.length === 0 ? (
        <div className="rounded-3xl bg-card p-6 shadow-sm shadow-foreground/5">
          <EmptyState
            icon={History}
            title="Pas encore de livraison terminée"
            description="Vos missions livrées apparaîtront ici avec ce qu'elles vous ont rapporté."
          />
        </div>
      ) : (
        <>
          <ul className="divide-y divide-foreground/5 rounded-3xl bg-card px-4 shadow-sm shadow-foreground/5 sm:px-6">
            {items.map((item) => (
              <li key={item.id}>
                <HistoryRow item={item} />
              </li>
            ))}
          </ul>
          <DeliveriesPagination
            page={page}
            total={total}
            perPage={HISTORY_PER_PAGE}
            hrefFor={(target) => `${ROUTES.courier}/history?page=${target}`}
          />
        </>
      )}
    </div>
  );
}