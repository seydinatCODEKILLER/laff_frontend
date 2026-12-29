// src/features/courier/components/mission-card.tsx
import {
  Check,
  Clock,
  MapPin,
  Navigation,
  Package,
  Phone,
  Store,
  TriangleAlert,
} from "lucide-react";
import Link from "next/link";
import { formatDay } from "@/features/deliveries/labels";
import { cn } from "@/lib/utils";
import { directionsUrl, formatPrice, PARCEL_LABELS } from "../labels";
import type { Mission } from "../types";
import { MissionActions } from "./mission-actions";
import { MissionStatusPill } from "./mission-status-pill";

type StopState = "next" | "done" | "pending" | "warning";

const STOP_STYLES: Record<StopState, string> = {
  next: "bg-brand text-brand-foreground ring-4 ring-brand/20",
  done: "bg-success/15 text-success",
  pending: "bg-muted text-muted-foreground",
  warning: "bg-destructive/10 text-destructive",
};

const ROUND =
  "flex size-11 shrink-0 items-center justify-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring";

function Stop({
  icon: Icon,
  label,
  address,
  href,
  state,
  last,
  children,
}: {
  icon: typeof Store;
  label: string;
  address: string;
  href: string;
  state: StopState;
  last?: boolean;
  children?: React.ReactNode;
}) {
  const Shown = state === "done" ? Check : Icon;
  return (
    <li className="flex gap-3">
      <div className="flex flex-col items-center">
        <span
          aria-hidden
          className={cn("flex size-9 items-center justify-center rounded-full", STOP_STYLES[state])}
        >
          <Shown className="size-4" />
        </span>
        {!last && (
          <span
            aria-hidden
            className={cn(
              "my-1.5 w-0.5 flex-1 rounded-full",
              state === "done" ? "bg-success/40" : "bg-border",
            )}
          />
        )}
      </div>
      <div className={cn("min-w-0 flex-1", !last && "pb-5")}>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p
          className={cn("leading-snug font-medium", state === "pending" && "text-muted-foreground")}
        >
          {address}
        </p>
        {children}
      </div>
      <Link
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Itinéraire vers ${address}`}
        className={cn(ROUND, "bg-muted/60 hover:bg-muted")}
      >
        <Navigation className="size-4" aria-hidden />
      </Link>
    </li>
  );
}

export function MissionCard({ mission }: { mission: Mission }) {
  const pickupDone = mission.status !== "ASSIGNED";
  const isIncident = mission.status === "INCIDENT";
  const economy = mission.mode === "ECONOMY" && mission.scheduledDate;

  const pickupState: StopState = pickupDone ? "done" : "next";
  const dropoffState: StopState = isIncident ? "warning" : pickupDone ? "next" : "pending";

  return (
    <article className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5 sm:p-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="font-heading text-3xl font-bold tabular-nums">
            {formatPrice(mission.price)}
          </p>
          <p className="text-xs text-muted-foreground">{mission.reference}</p>
        </div>
        <MissionStatusPill status={mission.status} />
      </header>

      {isIncident && (
        <div className="mt-4 flex gap-3 rounded-2xl bg-destructive/10 p-4 text-sm">
          <TriangleAlert className="size-5 shrink-0 text-destructive" aria-hidden />
          <p>Incident signalé. Contactez le support ou reprenez la livraison.</p>
        </div>
      )}

      <ol className="mt-5">
        <Stop
          icon={Store}
          label="Collecte"
          address={mission.pickupAddress}
          state={pickupState}
          href={directionsUrl({
            latitude: mission.pickupLatitude,
            longitude: mission.pickupLongitude,
            address: mission.pickupAddress,
          })}
        />
        <Stop
          last
          icon={MapPin}
          label="Livraison"
          address={mission.dropoffAddress}
          state={dropoffState}
          href={directionsUrl({
            latitude: mission.latitude,
            longitude: mission.longitude,
            address: mission.dropoffAddress,
          })}
        />
      </ol>

      <div className="mt-5 flex items-center gap-3 rounded-2xl bg-muted/50 p-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{mission.recipientName}</p>
          <p className="text-sm text-muted-foreground">{mission.recipientPhone}</p>
        </div>
        <a
          href={`tel:${mission.recipientPhone}`}
          aria-label={`Appeler ${mission.recipientName}`}
          className={cn(ROUND, "bg-success/15 text-success hover:bg-success/25")}
        >
          <Phone className="size-4" aria-hidden />
        </a>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Package className="size-4" aria-hidden />
          {PARCEL_LABELS[mission.parcelSize]}
        </span>
        {economy && (
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4" aria-hidden />
            Économique, {formatDay(mission.scheduledDate!)}
          </span>
        )}
      </div>
      {mission.parcelDescription && <p className="mt-2 text-sm">{mission.parcelDescription}</p>}
      {mission.instructions && (
        <p className="mt-3 rounded-2xl bg-amber-500/10 p-3 text-sm">{mission.instructions}</p>
      )}

      <MissionActions mission={mission} />
    </article>
  );
}
