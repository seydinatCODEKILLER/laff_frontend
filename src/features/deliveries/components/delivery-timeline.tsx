import {
  Ban,
  Bike,
  Check,
  Clock,
  House,
  Package,
  Plus,
  TriangleAlert,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDateTime, STATUS_LABELS } from "../labels";
import type { DeliveryHistoryEntry, DeliveryStatus } from "../types";

const ICONS: Record<DeliveryStatus, LucideIcon> = {
  NEW: Plus,
  PENDING_CONFIRMATION: Clock,
  CONFIRMED: Check,
  ASSIGNED: UserCheck,
  PICKED_UP: Package,
  IN_TRANSIT: Bike,
  DELIVERED: House,
  CANCELLED: Ban,
  INCIDENT: TriangleAlert,
};

export function DeliveryTimeline({ history }: { history: DeliveryHistoryEntry[] }) {
  return (
    <ol className="space-y-4">
      {history.map((entry, index) => {
        const last = index === history.length - 1;
        const Icon = ICONS[entry.status];
        return (
          <li key={entry.id} className="relative flex gap-4">
            {!last && (
              <span
                aria-hidden
                className="absolute top-9 -bottom-4 left-4.5 border-l-2 border-dashed border-brand/70"
              />
            )}
            <span
              aria-hidden
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-2xl",
                last ? "bg-brand text-brand-foreground" : "bg-muted text-muted-foreground",
              )}
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 pt-0.5">
              <p className={cn("text-sm", last ? "font-semibold" : "font-medium")}>
                {entry.status === "NEW" ? "Livraison créée" : STATUS_LABELS[entry.status]}
              </p>
              <p className="text-xs text-muted-foreground">{formatDateTime(entry.createdAt)}</p>
              {entry.note && <p className="mt-2 rounded-xl bg-muted px-3 py-2 text-sm">{entry.note}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}