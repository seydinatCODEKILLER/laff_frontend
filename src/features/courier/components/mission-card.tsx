import { MapPin, Navigation, Package, Phone, Store } from "lucide-react";
import Link from "next/link";
import { formatDay } from "@/features/deliveries/labels";
import { cn } from "@/lib/utils";
import { directionsUrl, formatPrice, MISSION_STATUS_LABELS, PARCEL_LABELS } from "../labels";
import type { Mission } from "../types";
import { MissionActions } from "./mission-actions";

const BADGE: Record<Mission["status"], string> = {
  ASSIGNED: "bg-brand/25",
  PICKED_UP: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  IN_TRANSIT: "bg-success/15 text-success",
  INCIDENT: "bg-destructive/10 text-destructive",
};

function Stop({
  icon: Icon,
  title,
  address,
  href,
  highlighted,
  children,
}: {
  icon: typeof MapPin;
  title: string;
  address: string;
  href: string;
  highlighted: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("flex gap-3", !highlighted && "opacity-60")}>
      <span
        aria-hidden
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full",
          highlighted ? "bg-brand text-brand-foreground" : "bg-muted",
        )}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{title}</p>
        <p className="font-medium">{address}</p>
        {children}
        <Link
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4"
        >
          <Navigation className="size-3.5" aria-hidden />
          Itinéraire
        </Link>
      </div>
    </div>
  );
}

export function MissionCard({ mission }: { mission: Mission }) {
  const collected = mission.status !== "ASSIGNED";
  const economy = mission.mode === "ECONOMY" && mission.scheduledDate;

  return (
    <article className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
      <header className="flex items-center justify-between gap-3 border-b px-5 py-3">
        <p className="font-mono text-sm font-medium">{mission.reference}</p>
        <span
          className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", BADGE[mission.status])}
        >
          {MISSION_STATUS_LABELS[mission.status]}
        </span>
      </header>

      <div className="space-y-5 p-5">
        <div className="relative space-y-5">
          {/* fil pointillé entre la collecte et la livraison */}
          <span
            aria-hidden
            className="absolute top-9 bottom-9 left-4.25 border-l-2 border-dotted border-brand"
          />
          <Stop
            icon={Store}
            title="Collecte"
            address={mission.pickupAddress}
            highlighted={!collected}
            href={directionsUrl({
              latitude: mission.pickupLatitude,
              longitude: mission.pickupLongitude,
              address: mission.pickupAddress,
            })}
          />
          <Stop
            icon={MapPin}
            title="Livraison"
            address={mission.dropoffAddress}
            highlighted={collected}
            href={directionsUrl({
              latitude: mission.latitude,
              longitude: mission.longitude,
              address: mission.dropoffAddress,
            })}
          >
            <p className="text-sm text-muted-foreground">{mission.recipientName}</p>
          </Stop>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <Link
            href={`tel:${mission.recipientPhone}`}
            className="inline-flex items-center gap-1.5 font-medium text-foreground underline-offset-4 hover:underline"
          >
            <Phone className="size-4" aria-hidden />
            {mission.recipientPhone}
          </Link>
          <span className="inline-flex items-center gap-1.5">
            <Package className="size-4" aria-hidden />
            {PARCEL_LABELS[mission.parcelSize]}
          </span>
          <span className="font-medium text-foreground">{formatPrice(mission.price)}</span>
        </div>

        {(mission.parcelDescription || mission.instructions || economy) && (
          <div className="space-y-1 rounded-xl bg-muted/50 p-3.5 text-sm">
            {mission.parcelDescription && <p>{mission.parcelDescription}</p>}
            {mission.instructions && (
              <p className="text-muted-foreground">Consigne : {mission.instructions}</p>
            )}
            {economy && (
              <p className="text-muted-foreground">
                Livraison économique prévue le {formatDay(mission.scheduledDate!)}.
              </p>
            )}
          </div>
        )}

        <MissionActions mission={mission} />
      </div>
    </article>
  );
}
