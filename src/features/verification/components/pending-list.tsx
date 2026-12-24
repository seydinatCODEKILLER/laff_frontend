import { cn } from "@/lib/utils";
import type { PendingPartner } from "../types";
import { PENDING_COLUMNS, PendingRow } from "./pending-row";

/** File d'attente en tableau : une ligne par dossier, la barre de gauche indique l'ancienneté */
export function PendingList({ partners }: { partners: PendingPartner[] }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
      <div
        aria-hidden="true"
        className={cn(
          "hidden items-center gap-x-4 border-b bg-muted/40 px-5 py-2.5 text-xs font-medium tracking-wide text-muted-foreground uppercase md:grid",
          PENDING_COLUMNS,
        )}
      >
        <span>Partenaire</span>
        <span>Type</span>
        <span>Contact</span>
        <span>Ancienneté</span>
        <span />
      </div>
      <ul className="divide-y">
        {partners.map((partner) => (
          <li key={`${partner.type}-${partner.id}`}>
            <PendingRow partner={partner} />
          </li>
        ))}
      </ul>
    </div>
  );
}