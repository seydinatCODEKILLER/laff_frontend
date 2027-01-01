import { Route } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { getPickupPointOptions, getTours, TourRow, TourSuggestionsPanel } from "@/features/tours";

export const metadata: Metadata = { title: "Tournées" };

const TOURS_PER_PAGE = 20;

export default async function AdminToursPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const [{ tours, total }, pickupPoints] = await Promise.all([
    getTours(page),
    getPickupPointOptions(),
  ]);
  const pages = Math.max(1, Math.ceil(total / TOURS_PER_PAGE));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Tournées"
        description="Regroupez les livraisons économiques compatibles en tournées réalisables, puis proposez-les aux partenaires."
      />

      <TourSuggestionsPanel pickupPoints={pickupPoints} />

      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-heading text-lg font-bold font-stretch-94%">Toutes les tournées</h2>
          {pages > 1 && (
            <p className="text-sm text-muted-foreground">
              Page {page} sur {pages}
            </p>
          )}
        </div>

        {tours.length === 0 ? (
          <EmptyState
            icon={Route}
            title="Aucune tournée pour l'instant"
            description="Créez votre première tournée à partir des suggestions ci-dessus."
          />
        ) : (
          <ul className="space-y-3">
            {tours.map((tour) => (
              <li key={tour.id}>
                <TourRow tour={tour} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
