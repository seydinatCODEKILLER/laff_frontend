import { Route } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { CourierTourCard, getCourierTours } from "@/features/tours";

export const metadata: Metadata = { title: "Mes tournées" };

export default async function CourierToursPage() {
  const tours = await getCourierTours();

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader
        title="Mes tournées"
        description={
          tours.length === 0
            ? "Vos tournées groupées apparaissent ici, arrêts dans l'ordre du circuit."
            : `${tours.length} tournée${tours.length > 1 ? "s" : ""} en cours d'exécution.`
        }
      />
      {tours.length === 0 ? (
        <EmptyState
          icon={Route}
          title="Aucune tournée en cours"
          description="Quand vous acceptez la proposition d'une tournée, elle apparaît ici avec ses arrêts dans l'ordre."
        />
      ) : (
        <ul className="space-y-5">
          {tours.map((tour) => (
            <li key={tour.id}>
              <CourierTourCard tour={tour} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
