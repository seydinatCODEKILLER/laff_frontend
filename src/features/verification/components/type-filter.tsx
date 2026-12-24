import { Inbox } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { PARTNER_LABELS, verificationPaths } from "../labels";
import type { PartnerType } from "../types";
import { PartnerTile } from "./partner-tile";

const TYPES: PartnerType[] = ["SHOP", "COURIER", "COMPANY"];

/** Compteurs de la file d'attente : chaque carte filtre la liste par type de dossier */
export function TypeFilter({
  active,
  counts,
}: {
  active?: PartnerType;
  counts: Record<PartnerType, number>;
}) {
  const total = TYPES.reduce((sum, type) => sum + counts[type], 0);
  const items = [
    {
      key: "all",
      label: "Tous les dossiers",
      count: total,
      href: verificationPaths.queue(),
      current: !active,
      type: undefined,
    },
    ...TYPES.map((type) => ({
      key: type,
      label: PARTNER_LABELS[type].plural,
      count: counts[type],
      href: verificationPaths.queue(type),
      current: active === type,
      type,
    })),
  ];

  return (
    <nav aria-label="Filtrer par type" className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(({ key, label, count, href, current, type }) => (
        <Link
          key={key}
          href={href}
          aria-current={current ? "page" : undefined}
          className={cn(
            "flex flex-col gap-4 rounded-2xl p-4 ring-1 transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
            current
              ? "bg-primary text-primary-foreground ring-primary"
              : "bg-card ring-foreground/10 hover:-translate-y-0.5 hover:shadow-md hover:ring-brand",
          )}
        >
          {type ? (
            <PartnerTile type={type} className={cn("size-10", current && "bg-white/15")} />
          ) : (
            <span
              aria-hidden="true"
              className={cn(
                "flex size-10 items-center justify-center rounded-2xl [&>svg]:size-5",
                current ? "bg-white/15" : "bg-brand/15",
              )}
            >
              <Inbox />
            </span>
          )}
          <div>
            <p
              className={cn(
                "font-heading text-3xl leading-none font-extrabold tracking-tight",
                count === 0 && !current && "text-muted-foreground",
              )}
            >
              {count}
            </p>
            <p
              className={cn(
                "mt-1.5 text-sm",
                current ? "text-primary-foreground/75" : "text-muted-foreground",
              )}
            >
              {label}
            </p>
          </div>
        </Link>
      ))}
    </nav>
  );
}
