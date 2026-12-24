import { ChevronRight, Clock } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  ageLabel,
  PARTNER_LABELS,
  VEHICLE_LABELS,
  verificationPaths,
  waitLevel,
  type WaitLevel,
} from "../labels";
import type { PendingPartner } from "../types";
import { PartnerTile } from "./partner-tile";

/** Colonnes partagées entre l'en-tête du tableau et ses lignes */
export const PENDING_COLUMNS = "md:grid-cols-[minmax(0,2fr)_7rem_minmax(0,1.3fr)_11rem_1rem]";

const BAR: Record<WaitLevel, string> = {
  fresh: "before:bg-success",
  waiting: "before:bg-brand",
  late: "before:bg-destructive",
};
const CHIP: Record<WaitLevel, string> = {
  fresh: "bg-success/15 text-success",
  waiting: "bg-brand/20 text-foreground",
  late: "bg-destructive/10 text-destructive",
};

export function PendingRow({ partner }: { partner: PendingPartner }) {
  const level = waitLevel(partner.createdAt);

  return (
    <Link
      href={verificationPaths.review(partner.type, partner.id)}
      className={cn(
        "group relative grid items-center gap-x-4 gap-y-2 px-5 py-4 transition-colors outline-none before:absolute before:inset-y-0 before:left-0 before:w-1 hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        PENDING_COLUMNS,
        BAR[level],
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <PartnerTile type={partner.type} className="size-10 rounded-xl" />
        <div className="min-w-0">
          <p className="truncate font-medium">{partner.name}</p>
          <p className="truncate text-xs text-muted-foreground md:hidden">
            {PARTNER_LABELS[partner.type].singular} · {partner.phone}
          </p>
        </div>
      </div>

      <p className="hidden text-sm text-muted-foreground md:block">
        {PARTNER_LABELS[partner.type].singular}
      </p>
      <p className="hidden truncate text-sm text-muted-foreground md:block">
        {partner.phone}
        {partner.vehicle && ` · ${VEHICLE_LABELS[partner.vehicle]}`}
      </p>

      <p
        className={cn(
          "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
          CHIP[level],
        )}
      >
        <Clock className="size-3.5" aria-hidden />
        Créé {ageLabel(partner.createdAt)}
      </p>

      <ChevronRight
        className="absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground transition-transform group-hover:translate-x-0.5 md:static md:translate-y-0 md:group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}