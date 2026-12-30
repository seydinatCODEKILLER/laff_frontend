import type { PendingPartner } from "../types";
import { PendingRow } from "./pending-row";

/** File d'attente : une seule carte, un dossier par ligne */
export function PendingList({ partners }: { partners: PendingPartner[] }) {
  return (
    <ul className="divide-y divide-foreground/5 overflow-hidden rounded-3xl bg-card shadow-sm shadow-foreground/5">
      {partners.map((partner) => (
        <li key={`${partner.type}-${partner.id}`}>
          <PendingRow partner={partner} />
        </li>
      ))}
    </ul>
  );
}