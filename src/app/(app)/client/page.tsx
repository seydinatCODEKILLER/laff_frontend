import { ArrowRight, Package } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { buttonVariants } from "@/components/ui/button";
import { ClientDeliveryRow, ClientKpis, clientPaths, getClientOverview } from "@/features/client";
import { requireSession } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Tableau de bord" };

/** Rappel du rattachement : les livraisons suivent le numéro du compte. */
function PhoneHint({ phone }: { phone: string }) {
  return (
    <p className="text-sm text-muted-foreground">
      Les livraisons adressées à votre numéro,{" "}
      <span className="font-medium text-foreground">{phone}</span>, apparaissent ici
      automatiquement.
    </p>
  );
}

export default async function ClientHomePage() {
  const [user, overview] = await Promise.all([requireSession(), getClientOverview()]);

  if (overview.total === 0) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader
          title={`Bonjour, ${user.firstName}`}
          description="Vos livraisons reçues via LAFF."
        />
        <EmptyState
          icon={Package}
          title="Aucune livraison pour l'instant"
          description="Quand une boutique vous livre via LAFF, la livraison apparaît ici automatiquement — créez votre compte avec le numéro que vous laissez aux boutiques."
        />
        <PhoneHint phone={user.phone} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title={`Bonjour, ${user.firstName}`}
        description="Vos livraisons reçues via LAFF, en un coup d'œil."
        actions={
          <Link href={clientPaths.list()} className={buttonVariants({ variant: "brand" })}>
            Mes livraisons
            <ArrowRight aria-hidden />
          </Link>
        }
      />

      <ClientKpis kpis={overview.kpis} />
      <section>
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-heading text-lg font-bold">En ce moment</h2>
          <Link
            href={clientPaths.list()}
            className="inline-flex items-center gap-1 rounded-sm text-sm font-medium underline decoration-brand decoration-2 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Tout voir
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>

        {overview.active.length > 0 ? (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {overview.active.map((delivery) => (
              <li key={delivery.id} className="lg:only:col-span-2">
                <ClientDeliveryRow delivery={delivery} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-3xl border border-dashed p-6 text-sm text-muted-foreground">
            Aucune livraison en cours. Vos prochaines commandes apparaîtront ici.
          </p>
        )}
      </section>
    </div>
  );
}
