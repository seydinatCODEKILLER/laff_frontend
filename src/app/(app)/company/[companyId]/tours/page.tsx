import { Route, Users } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { CompanyTourCard, getCompanyTours } from "@/features/tours";

export const metadata: Metadata = { title: "Tournées de l'équipe" };

export default async function CompanyToursPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(companyId)) notFound();
  const tours = await getCompanyTours(companyId);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader
        title="Tournées de l'équipe"
        description={
          tours.length === 0
            ? "Les tournées acceptées par vos livreurs apparaissent ici, avec leur progression."
            : `${tours.length} tournée${tours.length > 1 ? "s" : ""} en cours d'exécution.`
        }
      />
      {tours.length === 0 ? (
        <div className="rounded-3xl bg-card p-6 shadow-sm shadow-foreground/5">
          <EmptyState
            icon={tours.length === 0 ? Route : Users}
            title="Aucune tournée en cours"
            description="Quand un de vos livreurs accepte une proposition de tournée, elle apparaît ici avec sa progression."
          />
        </div>
      ) : (
        <ul className="space-y-4">
          {tours.map((tour) => (
            <li key={tour.id}>
              <CompanyTourCard tour={tour} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
