import { ChevronRight, FileCheck, Inbox, Truck } from "lucide-react";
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

export const metadata: Metadata = { title: "Espace livreur" };

function Tile({
  href,
  icon: Icon,
  count,
  label,
  tone,
  badge,
}: {
  href: string;
  icon: typeof Inbox;
  count: number;
  label: string;
  tone: "brand" | "sky";
  badge?: string;
}) {
  const active = count > 0;
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex items-center gap-4 rounded-2xl bg-card p-5 ring-1 transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "ring-foreground/10 hover:shadow-md hover:ring-brand/40"
          : "ring-foreground/10 hover:ring-foreground/20",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl [&>svg]:size-5",
          tone === "brand" && "bg-brand/15 text-brand",
          tone === "sky" && "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400",
        )}
      >
        <Icon />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="font-heading text-3xl leading-none font-bold tracking-tight tabular-nums">
            {count}
          </span>
          {active && badge && (
            <span
              className={cn(
                "inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold ring-1",
                tone === "brand" && "bg-brand/15 text-brand ring-brand/30",
                tone === "sky" &&
                  "bg-sky-100 text-sky-700 ring-sky-600/20 dark:bg-sky-500/15 dark:text-sky-400 dark:ring-sky-500/30",
              )}
            >
              {badge}
            </span>
          )}
        </div>
        <span className="mt-1 block text-sm text-muted-foreground">{label}</span>
      </div>
      <ChevronRight
        className="size-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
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
  const pending = courier.status !== "APPROVED";

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <PageHeader
        title="Bonjour"
        description={`${VEHICLE_LABELS[courier.vehicleType]} · ${courier.company ? courier.company.name : "Indépendant"}`}
      />

      <AvailabilityCard courier={courier} />

      {pending && (
        <Link
          href={`${ROUTES.courier}/documents`}
          className="group flex items-start gap-4 rounded-2xl border border-amber-300/60 bg-amber-50/50 p-5 transition-all outline-none hover:border-amber-400 hover:bg-amber-50 focus-visible:ring-2 focus-visible:ring-ring dark:border-amber-500/30 dark:bg-amber-500/5 dark:hover:bg-amber-500/10"
        >
          <span
            aria-hidden
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400"
          >
            <FileCheck className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{copy.title}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{copy.description}</p>
          </div>
          <ChevronRight
            className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </Link>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Tile
          href={`${ROUTES.courier}/proposals`}
          icon={Inbox}
          count={proposals.length}
          label={proposals.length > 1 ? "propositions à traiter" : "proposition à traiter"}
          tone="brand"
          badge="à traiter"
        />
        <Tile
          href={`${ROUTES.courier}/missions`}
          icon={Truck}
          count={missions.length}
          label={missions.length > 1 ? "missions en cours" : "mission en cours"}
          tone="sky"
          badge="en cours"
        />
      </div>

      <ZonesCard zones={zones} selectedIds={courier.zones.map((zone) => zone.id)} />
    </div>
  );
}
