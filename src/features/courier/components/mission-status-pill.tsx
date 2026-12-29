"use client";

import { cn } from "@/lib/utils";
import { MISSION_STATUS_LABELS } from "../labels";
import type { Mission } from "../types";

const STYLES: Record<Mission["status"], string> = {
  ASSIGNED: "bg-brand/15 text-brand",
  PICKED_UP: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
  IN_TRANSIT: "bg-success/10 text-success",
  INCIDENT: "bg-destructive/10 text-destructive",
};

export function MissionStatusPill({ status }: { status: Mission["status"] }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium",
        STYLES[status],
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {MISSION_STATUS_LABELS[status]}
    </span>
  );
}
