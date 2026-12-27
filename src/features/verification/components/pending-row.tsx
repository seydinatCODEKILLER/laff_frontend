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

const STYLE: Record<
  WaitLevel,
  { accent: string; chip: string; dot: string }
> = {
  fresh: {
    accent: "bg-success",
    chip: "bg-success/10 text-success ring-success/20",
    dot: "bg-success",
  },
  waiting: {
    accent: "bg-brand",
    chip: "bg-brand/15 text-brand ring-brand/30",
    dot: "bg-brand",
  },
  late: {
    accent: "bg-destructive",
    chip: "bg-destructive/10 text-destructive ring-destructive/20",
    dot: "bg-destructive",
  },
};

export function PendingRow({ partner }: { partner: PendingPartner }) {
  const level = waitLevel(partner.createdAt);
  const s = STYLE[level];

  return (
    <Link
      href={verificationPaths.review(partner.type, partner.id)}
      className={cn(
        "group relative flex items-center gap-3 rounded-2xl border bg-card p-4 pl-5 transition-all outline-none",
        "border-foreground/10 hover:border-brand/40 hover:shadow-md hover:shadow-foreground/5",
        "focus-visible:border-brand/40 focus-visible:ring-2 focus-visible:ring-ring",
      )}
    >
      {/* Barre d'urgence verticale */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-1/2 left-0 h-8 w-1 -translate-y-1/2 rounded-r-full",
          s.accent,
        )}
      />

      <PartnerTile type={partner.type} className="size-11 [&>svg]:size-5" />

      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold tracking-tight">
          {partner.name}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {PARTNER_LABELS[partner.type].singular}
          <span className="mx-1.5 text-muted-foreground/40">·</span>
          {partner.phone}
          {partner.vehicle && (
            <>
              <span className="mx-1.5 text-muted-foreground/40">·</span>
              {VEHICLE_LABELS[partner.vehicle]}
            </>
          )}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1",
            s.chip,
          )}
        >
          <span aria-hidden className={cn("size-1.5 rounded-full", s.dot)} />
          <Clock className="hidden size-3 sm:inline" aria-hidden />
          {ageLabel(partner.createdAt)}
        </span>
        <ChevronRight
          aria-hidden
          className="hidden size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 sm:block"
        />
      </div>
    </Link>
  );
}