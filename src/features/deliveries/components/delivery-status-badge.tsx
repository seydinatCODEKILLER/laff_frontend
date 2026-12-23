import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { STATUS_LABELS } from "../labels";
import type { DeliveryStatus } from "../types";

const TONES: Record<DeliveryStatus, string> = {
  NEW: "bg-secondary text-secondary-foreground",
  PENDING_CONFIRMATION: "bg-secondary text-secondary-foreground",
  CONFIRMED: "bg-brand/20 text-foreground",
  ASSIGNED: "bg-brand/20 text-foreground",
  PICKED_UP: "bg-brand text-brand-foreground",
  IN_TRANSIT: "bg-brand text-brand-foreground",
  DELIVERED: "bg-success/15 text-success",
  CANCELLED: "bg-muted text-muted-foreground",
  INCIDENT: "bg-destructive/10 text-destructive",
};

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  return (
    <Badge variant="outline" className={cn("border-transparent", TONES[status])}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
