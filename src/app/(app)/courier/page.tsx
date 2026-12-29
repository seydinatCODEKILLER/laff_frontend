import { ArrowRight, FileCheck, Inbox, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { AvailabilityCard } from "@/features/courier/components/availability-card";
import { ZonesCard } from "@/features/courier/components/zones-card";
import { COURIER_STATUS_COPY } from "@/features/courier/labels";
import { getCourier, getMissions, getProposals } from "@/features/courier/server";
import { getZones } from "@/features/pricing/server";
import { VEHICLE_LABELS } from "@/features/verification/labels";
import { ROUTES } from "@/config/routes";

export const metadata: Metadata = { title: "Espace livreur" };

function Tile({
  href,
  icon: Icon,
  count,
  label,
}: {
  href: string;
  icon: typeof Inbox;
  count: number;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 transition-colors outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span aria-hidden className="flex size-11 items-center justify-center rounded-xl bg-brand/20">
        <Icon className="size-5" />
      </span>
      <span className="flex-1">
        <span className="block font-heading text-2xl leading-none font-bold">{count}</span>
        <span className="text-sm text-muted-foreground">{label}</span>
      </span>
      <ArrowRight
        className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}

export default async function CourierHomePage() {
  const courier = (await getCourier())!;
  const [zones, proposals, missions] = await Promise.all([
    getZones(),
    getProposals(),
    getMissions(),
  ]);
  const copy = COURIER_STATUS_COPY[courier.status];

  return (
    <>
      <PageHeader
        title="Bonjour"
        description={`${VEHICLE_LABELS[courier.vehicleType]}${courier.company ? ` · ${courier.company.name}` : " · indépendant"}`}
      />

      <div className="space-y-4">
        <AvailabilityCard courier={courier} />

        <div className="grid gap-4 sm:grid-cols-2">
          <Tile
            href={`${ROUTES.courier}/proposals`}
            icon={Inbox}
            count={proposals.length}
            label={proposals.length > 1 ? "propositions à traiter" : "proposition à traiter"}
          />
          <Tile
            href={`${ROUTES.courier}/missions`}
            icon={Truck}
            count={missions.length}
            label={missions.length > 1 ? "missions en cours" : "mission en cours"}
          />
        </div>

        {courier.status !== "APPROVED" && (
          <Link
            href={`${ROUTES.courier}/documents`}
            className="flex items-center gap-4 rounded-2xl border border-dashed p-5 transition-colors hover:bg-muted/40"
          >
            <FileCheck className="size-5 shrink-0" aria-hidden />
            <span className="flex-1">
              <span className="block font-medium">{copy.title}</span>
              <span className="text-sm text-muted-foreground">{copy.description}</span>
            </span>
            <span className="text-sm font-medium underline underline-offset-4">Mes documents</span>
          </Link>
        )}

        <ZonesCard zones={zones} selectedIds={courier.zones.map((zone) => zone.id)} />
      </div>
    </>
  );
}
