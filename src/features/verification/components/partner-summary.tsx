import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDocumentDate } from "../documents";
import { ageLabel, PARTNER_LABELS, VEHICLE_LABELS, waitLevel } from "../labels";
import type { PendingPartner } from "../types";
import { PartnerTile } from "./partner-tile";

/** Identité du dossier : titre sobre, puis une bande d'informations en cellules */
export function PartnerSummary({ partner }: { partner: PendingPartner }) {
  const late = waitLevel(partner.createdAt) === "late";
  const cells = [
    { label: "Type", value: PARTNER_LABELS[partner.type].singular },
    {
      label: "Téléphone",
      value: (
        <a href={`tel:${partner.phone}`} className="underline-offset-4 hover:underline">
          {partner.phone}
        </a>
      ),
    },
    partner.vehicle
      ? { label: "Véhicule", value: VEHICLE_LABELS[partner.vehicle] }
      : { label: "Statut", value: "En attente de validation" },
    { label: "Créé le", value: formatDocumentDate(partner.createdAt) },
  ];

  return (
    <header className="space-y-5">
      <div className="flex flex-wrap items-center gap-4">
        <PartnerTile
          type={partner.type}
          className="size-14 rounded-2xl bg-brand text-brand-foreground [&>svg]:size-6"
        />{" "}
        <h1 className="min-w-0 flex-1 basis-40 font-heading text-2xl font-extrabold tracking-tight font-stretch-94% sm:truncate sm:text-4xl">
          {partner.name}
        </h1>
        <p
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
            late ? "bg-destructive/10 text-destructive" : "bg-brand/20 text-foreground",
          )}
        >
          <Clock className="size-3.5" aria-hidden />
          Créé {ageLabel(partner.createdAt)}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-border ring-1 ring-foreground/10 sm:grid-cols-4">
        {cells.map(({ label, value }) => (
          <div key={label} className="bg-card p-4">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-sm font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}
