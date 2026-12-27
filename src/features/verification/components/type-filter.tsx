import { Inbox } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { PARTNER_LABELS, verificationPaths } from "../labels";
import type { PartnerType } from "../types";
import { PartnerTile } from "./partner-tile";

const TYPES: PartnerType[] = ["SHOP", "COURIER", "COMPANY"];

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
      type: undefined as PartnerType | undefined,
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
            "group relative flex flex-col gap-3 overflow-hidden rounded-2xl p-4 ring-1 transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
            current
              ? "bg-brand text-brand-foreground ring-brand shadow-lg shadow-brand/20"
              : "bg-card ring-foreground/10 hover:-translate-y-0.5 hover:shadow-md hover:ring-brand/40",
          )}
        >
          {current && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_60%)]"
            />
          )}

          <div className="relative flex items-center justify-between gap-2">
            {type ? (
              <PartnerTile
                type={type}
                className={cn(
                  "size-10 [&>svg]:size-5",
                  current && "bg-brand-foreground/15 text-brand-foreground",
                )}
              />
            ) : (
              <span
                aria-hidden
                className={cn(
                  "flex size-10 items-center justify-center rounded-2xl [&>svg]:size-5",
                  current ? "bg-brand-foreground/15 text-brand-foreground" : "bg-brand/15 text-brand",
                )}
              >
                <Inbox />
              </span>
            )}
            <span
              className={cn(
                "font-heading text-3xl leading-none font-extrabold tracking-tight tabular-nums",
                current
                  ? "text-brand-foreground"
                  : count === 0
                    ? "text-muted-foreground"
                    : "text-foreground",
              )}
            >
              {count}
            </span>
          </div>

          <p
            className={cn(
              "relative text-sm font-medium",
              current ? "text-brand-foreground/85" : "text-muted-foreground",
            )}
          >
            {label}
          </p>
        </Link>
      ))}
    </nav>
  );
}