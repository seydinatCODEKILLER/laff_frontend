import { ArrowUpRight, ChevronRight, FileCheck, Inbox, Truck } from "lucide-react";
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
import { cn } from "@/lib/utils";
import { AnimatedNumber } from "@/components/shared/motion";

export const metadata: Metadata = { title: "Espace livreur" };

const TONES = {
  brand: "bg-brand/10 text-brand",
  sky: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
};

function Tile({
  href,
  icon: Icon,
  count,
  label,
  tone,
}: {
  href: string;
  icon: typeof Inbox;
  count: number;
  label: string;
  tone: keyof typeof TONES;
}) {
  return (
    <Link
      href={href}
      className="group relative flex min-h-40 flex-col justify-between overflow-hidden rounded-3xl bg-card p-5 ring-1 ring-foreground/10 transition-transform outline-none hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] motion-reduce:transform-none"
    >
      <Icon aria-hidden className="absolute -right-5 -bottom-5 size-28 opacity-[0.06]" />
      <div className="flex items-center justify-between">
        <span
          aria-hidden
          className={cn("flex size-11 items-center justify-center rounded-2xl", TONES[tone])}
        >
          <Icon className="size-5" />
        </span>
        <ArrowUpRight
          aria-hidden
          className="size-4 text-muted-foreground group-hover:text-foreground"
        />
      </div>
      <div>
        <span
          className={cn(
            "font-heading text-4xl leading-none font-extrabold tabular-nums",
            count === 0 && "text-muted-foreground/50",
          )}
        >
          <AnimatedNumber value={count} />
        </span>
        <span className="mt-2 block text-sm text-muted-foreground">{label}</span>
      </div>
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
  const pending = courier.status !== "APPROVED";

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader
        title="Bonjour"
        description={`${VEHICLE_LABELS[courier.vehicleType]} · ${courier.company ? courier.company.name : "Indépendant"}`}
      />

      <AvailabilityCard courier={courier} />

      {pending && (
        <Link
          href={`${ROUTES.courier}/documents`}
          className="flex items-center gap-4 rounded-3xl bg-amber-500/10 p-5 transition-colors outline-none hover:bg-amber-500/15 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <FileCheck aria-hidden className="size-6 shrink-0 text-amber-700 dark:text-amber-400" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{copy.title}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{copy.description}</p>
          </div>
          <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        </Link>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        <Tile
          href={`${ROUTES.courier}/proposals`}
          icon={Inbox}
          count={proposals.length}
          label={proposals.length > 1 ? "propositions à traiter" : "proposition à traiter"}
          tone="brand"
        />
        <Tile
          href={`${ROUTES.courier}/missions`}
          icon={Truck}
          count={missions.length}
          label={missions.length > 1 ? "missions en cours" : "mission en cours"}
          tone="sky"
        />
      </div>

      <ZonesCard zones={zones} selectedIds={courier.zones.map((zone) => zone.id)} />
    </div>
  );
}
