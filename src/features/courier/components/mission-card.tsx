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

function StopIcon({ state, icon: Icon }: { state: StopState; icon: typeof Store }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex size-9 shrink-0 items-center justify-center rounded-full",
        state === "next" && "bg-brand text-brand-foreground",
        state === "done" && "bg-success/15 text-success",
        state === "pending" && "bg-muted text-muted-foreground",
        state === "warning" && "bg-destructive/10 text-destructive",
      )}
    >
      {state === "next" && (
        <span
          aria-hidden
          className="absolute -inset-1 animate-pulse rounded-full ring-2 ring-brand/30"
        />
      )}
      {state === "done" ? <Check className="size-4" /> : <Icon className="size-4" />}
    </span>
  );
}

function Stop({
  icon: Icon,
  label,
  address,
  href,
  state,
  children,
}: {
  icon: typeof Store;
  label: string;
  address: string;
  href: string;
  state: StopState;
  children?: React.ReactNode;
}) {
  const muted = state === "pending";
  return (
    <div className="relative z-10 flex gap-3">
      <StopIcon state={state} icon={Icon} />
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
          {label}
        </p>
        <p
          className={cn(
            "mt-0.5 text-[15px] leading-snug font-medium",
            muted ? "text-muted-foreground" : "text-foreground",
          )}
        >
          {address}
        </p>
        {children}
        <Link
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-brand underline-offset-4 hover:underline"
        >
          <Navigation className="size-3.5" aria-hidden />
          Itinéraire
        </Link>
      </div>
    </div>
  );
}

export function MissionCard({ mission }: { mission: Mission }) {
  const pickupDone = mission.status !== "ASSIGNED";
  const isIncident = mission.status === "INCIDENT";
  const economy = mission.mode === "ECONOMY" && mission.scheduledDate;

  const pickupState: StopState = isIncident ? "done" : pickupDone ? "done" : "next";
  const dropoffState: StopState = isIncident ? "warning" : pickupDone ? "next" : "pending";
  const connectorTone = isIncident ? "bg-destructive/30" : pickupDone ? "bg-brand" : "bg-border";

  const hasNotes = Boolean(mission.parcelDescription || mission.instructions);

  return (
    <article className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
      <header className="flex items-start justify-between gap-3 border-b border-foreground/5 px-5 py-4">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
            {mission.reference}
          </p>
          <p className="mt-0.5 font-heading text-2xl font-bold tracking-tight tabular-nums">
            {formatPrice(mission.price)}
          </p>
        </div>
        <MissionStatusPill status={mission.status} />
      </header>

      <div className="space-y-4 p-5">
        {isIncident && (
          <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3.5">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
            <div className="text-sm">
              <p className="font-medium text-destructive">Incident signalé</p>
              <p className="mt-0.5 text-muted-foreground">
                Contactez le support ou reprenez la livraison ci-dessous.
              </p>
            </div>
          </div>
        )}

        <div>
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
          <div aria-hidden className={cn("ml-4.25 h-5 w-0.5 rounded-full", connectorTone)} />
          <Stop
            icon={MapPin}
            label="Livraison"
            address={mission.dropoffAddress}
            state={dropoffState}
            href={directionsUrl({
              latitude: mission.latitude,
              longitude: mission.longitude,
              address: mission.dropoffAddress,
            })}
          >
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-sm text-muted-foreground">{mission.recipientName}</span>
              <Link
                href={`tel:${mission.recipientPhone}`}
                className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground underline-offset-4 hover:bg-muted/70 hover:underline"
              >
                <Phone className="size-3" aria-hidden />
                {mission.recipientPhone}
              </Link>
            </div>
          </Stop>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
            <Package className="size-3" aria-hidden />
            {PARCEL_LABELS[mission.parcelSize]}
          </span>
          {economy && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
              <Clock className="size-3" aria-hidden />
              Économique · {formatDay(mission.scheduledDate!)}
            </span>
          )}
        </div>

        {hasNotes && (
          <div className="space-y-2 rounded-xl border border-foreground/5 bg-muted/30 p-3.5 text-sm">
            {mission.parcelDescription && (
              <p className="flex items-start gap-2">
                <Package className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                <span>{mission.parcelDescription}</span>
              </p>
            )}
            {mission.instructions && (
              <p className="flex items-start gap-2 text-muted-foreground">
                <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <span>{mission.instructions}</span>
              </p>
            )}
          </div>
        )}

        <MissionActions mission={mission} />
      </div>
    </article>
  );
}
