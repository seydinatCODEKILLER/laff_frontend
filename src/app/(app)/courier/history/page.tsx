import { History } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { ROUTES } from "@/config/routes";
import { DeliveriesPagination } from "@/features/deliveries/components/deliveries-pagination";
import { HistoryRow } from "@/features/courier/components/history-row";
import { getHistory, HISTORY_PER_PAGE } from "@/features/courier/server";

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
    <>
      <PageHeader title="Historique" description="Vos livraisons terminées et annulées." />
      {items.length === 0 ? (
        <EmptyState
          icon={History}
          title="Pas encore de livraison terminée"
          description="Vos missions livrées apparaîtront ici avec ce qu'elles vous ont rapporté."
        />
      ) : (
        <>
          <ul className="space-y-3">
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
    </>
  );
}