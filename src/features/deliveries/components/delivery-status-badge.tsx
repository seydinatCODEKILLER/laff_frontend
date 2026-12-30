import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { STATUS_LABELS } from "../labels";
import type { DeliveryStatus } from "../types";

const WAITING = "bg-muted text-muted-foreground";
const PLANNED = "bg-amber-500/10 text-amber-700 dark:text-amber-400";
const MOVING = "bg-sky-500/10 text-sky-700 dark:text-sky-400";

const TONES: Record<DeliveryStatus, string> = {
  NEW: WAITING,
  PENDING_CONFIRMATION: WAITING,
  CONFIRMED: PLANNED,
  ASSIGNED: PLANNED,
  PICKED_UP: MOVING,
  IN_TRANSIT: MOVING,
  DELIVERED: "bg-success/10 text-success",
  CANCELLED: WAITING,
  INCIDENT: "bg-destructive/10 text-destructive",
};

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  return (
    <Badge variant="outline" className={cn("gap-1.5 border-transparent px-2.5 py-1", TONES[status])}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status]}
    </Badge>
  );
}