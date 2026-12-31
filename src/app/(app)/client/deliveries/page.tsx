import { Package } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { DeliveriesPagination, FILTER_STATUSES, type DeliveryStatus } from "@/features/deliveries";
import {
  CLIENT_DELIVERIES_PER_PAGE,
  ClientDeliveryRow,
  ClientStatusTabs,
  clientPaths,
  getClientDeliveries,
} from "@/features/client";
import { requireSession } from "@/lib/auth/guards";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Mes livraisons" };

interface SearchParams {
  status?: string;
  page?: string;
}

const CARD = "rounded-3xl bg-card shadow-sm shadow-foreground/5";

export default async function ClientDeliveriesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const user = await requireSession();
  const status = FILTER_STATUSES.find((item) => item === params.status) as
    DeliveryStatus | undefined;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const { deliveries, total } = await getClientDeliveries({ page, status });
  const hrefFor = (target: number) =>
    clientPaths.list({ status: status ?? undefined, page: target });

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <PageHeader
        title="Mes livraisons"
        description={`Tout ce qui est adressé à votre numéro, ${user.phone}.`}
      />

      <ClientStatusTabs active={status} />

      {deliveries.length === 0 ? (
        <div className={cn(CARD, "p-6")}>
          <EmptyState
            icon={Package}
            title={status ? "Aucune livraison avec ce statut" : "Aucune livraison pour l'instant"}
            description={
              status
                ? "Essayez un autre filtre, ou consultez toutes vos livraisons."
                : "Quand une boutique vous livre via LAFF avec ce numéro, la livraison apparaît ici automatiquement."
            }
          />
        </div>
      ) : (
        <>
          <ul className={cn(CARD, "divide-y divide-foreground/5 overflow-hidden")}>
            {deliveries.map((delivery) => (
              <li key={delivery.id}>
                <ClientDeliveryRow delivery={delivery} />
              </li>
            ))}
          </ul>
          <DeliveriesPagination
            page={page}
            total={total}
            perPage={CLIENT_DELIVERIES_PER_PAGE}
            hrefFor={hrefFor}
          />
        </>
      )}
    </div>
  );
}
