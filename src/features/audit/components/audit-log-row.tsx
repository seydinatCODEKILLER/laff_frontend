import {
  FileText,
  KeyRound,
  MapPinPlus,
  MapPinned,
  ShieldCheck,
  TriangleAlert,
  UserMinus,
  UserPlus,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { ROLE_LABELS } from "@/config/roles";
import { cn } from "@/lib/utils";
import { AUDIT_ACTION_LABELS } from "../labels";
import type { AuditAction, AuditLog } from "../types";

const ACTION_ICONS: Record<AuditAction, LucideIcon> = {
  PARTNER_REVIEWED: ShieldCheck,
  PARTNER_DOCUMENT_REPLACED: FileText,
  USER_DEACTIVATED: UserMinus,
  USER_REACTIVATED: UserPlus,
  ZONE_CREATED: MapPinPlus,
  ZONE_UPDATED: MapPinned,
  TARIFF_SAVED: Wallet,
  DELIVERY_CANCELLED: X,
  DELIVERY_INCIDENT: TriangleAlert,
  PASSWORD_RESET: KeyRound,
};

const DANGER = "bg-destructive/10 text-destructive";

const TONE: Partial<Record<AuditAction, string>> = {
  USER_DEACTIVATED: DANGER,
  DELIVERY_CANCELLED: DANGER,
  DELIVERY_INCIDENT: DANGER,
  USER_REACTIVATED: "bg-success/10 text-success",
};

const time = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Dakar",
});

/** Motif laissé par l'auteur (rejet, suspension, incident, annulation). */
function noteOf(metadata: AuditLog["metadata"]): string | null {
  for (const key of ["reason", "note"]) {
    const value = metadata?.[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

export function AuditLogRow({ log }: { log: AuditLog }) {
  const Icon = ACTION_ICONS[log.action];
  const note = noteOf(log.metadata);
  const actor = log.actorName
    ? `${log.actorName}${log.actorRole ? ` (${ROLE_LABELS[log.actorRole]})` : ""}`
    : log.actorId
      ? "Compte supprimé"
      : "Système";

  return (
    <article className="flex items-start gap-4">
      <span aria-hidden className="relative flex size-10 shrink-0 rounded-2xl bg-card">
        <span
          className={cn(
            "flex size-full items-center justify-center rounded-2xl",
            TONE[log.action] ?? "bg-brand/15",
          )}
        >
          <Icon className="size-4" />
        </span>
      </span>

      <div className="min-w-0 flex-1 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-muted-foreground">
            {AUDIT_ACTION_LABELS[log.action]}
          </p>
          <time dateTime={String(log.createdAt)} className="text-xs tabular-nums">
            {time.format(new Date(log.createdAt))}
          </time>
        </div>
        <p className="mt-1 leading-snug font-medium">{log.description}</p>
        <p className="mt-1 text-xs text-muted-foreground">{actor}</p>
        {note && <p className="mt-3 rounded-xl bg-muted px-3 py-2 text-sm">Motif : {note}</p>}
      </div>
    </article>
  );
}