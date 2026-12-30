import { ChevronRight } from "lucide-react";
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

const CHIP: Record<WaitLevel, string> = {
  fresh: "bg-success/10 text-success",
  waiting: "bg-brand/15 text-brand",
  late: "bg-destructive/10 text-destructive",
};

export function PendingRow({ partner }: { partner: PendingPartner }) {
  return (
    <Link
      href={verificationPaths.review(partner.type, partner.id)}
      className="flex items-center gap-3 p-4 transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-5"
    >
      <PartnerTile type={partner.type} className="size-11" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{partner.name}</p>
        <p className="truncate text-sm text-muted-foreground">
          {PARTNER_LABELS[partner.type].singular}
          {partner.vehicle && `, ${VEHICLE_LABELS[partner.vehicle]}`}
        </p>
        <p className="truncate text-xs text-muted-foreground">{partner.phone}</p>
      </div>
      <span
        className={cn(
          "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium",
          CHIP[waitLevel(partner.createdAt)],
        )}
      >
        {ageLabel(partner.createdAt)}
      </span>
      <ChevronRight aria-hidden className="hidden size-4 text-muted-foreground sm:block" />
    </Link>
  );
}
