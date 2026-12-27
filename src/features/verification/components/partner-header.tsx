import { Clock, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { ageLabel, PARTNER_LABELS, VEHICLE_LABELS, waitLevel } from "../labels";
import type { PendingPartner } from "../types";
import { PartnerTile } from "./partner-tile";

/** Bandeau du dossier : même langage visuel que l'en-tête d'une boutique */
export function PartnerHeader({ partner }: { partner: PendingPartner }) {
  const late = waitLevel(partner.createdAt) === "late";

  return (
    <header>
      <div
        aria-hidden="true"
        className="relative h-24 overflow-hidden rounded-2xl bg-[#0f1b2d] sm:h-28"
      >
        <div className="absolute inset-0 bg-[repeating-linear-gradient(120deg,transparent_0_56px,rgba(255,255,255,0.045)_56px_57px)]" />
        <svg
          viewBox="0 0 800 112"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
        >
          <path
            d="M-10 92 C 140 92, 200 22, 360 42 S 600 100, 810 30"
            fill="none"
            stroke="#ffc400"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="1 11"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      <div className="-mt-9 flex flex-wrap items-start gap-x-4 gap-y-3 px-4 sm:-mt-10 sm:px-6">
        <PartnerTile
          type={partner.type}
          className="relative size-18 rounded-2xl bg-brand text-brand-foreground ring-4 ring-background sm:size-20 [&>svg]:size-7"
        />
        <div className="min-w-0 flex-1 pt-10 sm:pt-11">
          <p className="text-sm text-muted-foreground">{PARTNER_LABELS[partner.type].singular}</p>
          <h1 className="truncate font-heading text-2xl font-extrabold tracking-tight font-stretch-94% sm:text-3xl">
            {partner.name}
          </h1>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Phone className="size-3.5" aria-hidden />
            {partner.phone}
            {partner.vehicle && ` · ${VEHICLE_LABELS[partner.vehicle]}`}
          </p>
        </div>
        <p
          className={cn(
            "mt-10 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium sm:mt-12",
            late ? "bg-destructive/10 text-destructive" : "bg-brand/20 text-foreground",
          )}
        >
          <Clock className="size-3.5" aria-hidden />
          Créé {ageLabel(partner.createdAt)}
        </p>
      </div>
    </header>
  );
}
