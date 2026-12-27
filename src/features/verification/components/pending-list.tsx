import type { PendingPartner } from "../types";
import { PendingRow } from "./pending-row";

/** File d'attente en grille de cartes : chaque dossier est une carte cliquable */
export function PendingList({ partners }: { partners: PendingPartner[] }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {partners.map((partner) => (
        <li key={`${partner.type}-${partner.id}`}>
          <PendingRow partner={partner} />
        </li>
      ))}
    </ul>
  );
}