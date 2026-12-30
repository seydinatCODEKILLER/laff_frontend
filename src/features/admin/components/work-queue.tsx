import { ArrowRight, Package, ShieldCheck, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";

interface WorkQueueProps {
  pendingValidations: number;
  toAssign: number;
  incidents: number;
}

function Item({
  href,
  icon: Icon,
  count,
  label,
  empty,
  urgent,
}: {
  href: string;
  icon: typeof Package;
  count: number;
  label: string;
  empty: string;
  urgent?: boolean;
}) {
  const idle = count === 0;
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-4 rounded-2xl p-5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        idle
          ? "bg-card ring-1 ring-foreground/10 hover:bg-muted/40"
          : "bg-sidebar text-sidebar-foreground hover:bg-sidebar/90",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl",
          idle
            ? "bg-muted"
            : urgent
              ? "bg-destructive text-white"
              : "bg-sidebar-primary text-sidebar-primary-foreground",
        )}
      >
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-3xl leading-none font-extrabold">{count}</span>
        <span
          className={cn(
            "mt-1 block text-sm",
            idle ? "text-muted-foreground" : "text-sidebar-foreground/75",
          )}
        >
          {idle ? empty : label}
        </span>
      </span>
      <ArrowRight
        className="size-4 opacity-60 transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}

/** Ce que l'admin doit traiter maintenant : c'est la première chose à voir */
export function WorkQueue({ pendingValidations, toAssign, incidents }: WorkQueueProps) {
  return (
    <section aria-label="À traiter" className="grid gap-4 md:grid-cols-3">
      <Item
        href={`${ROUTES.admin}/verification`}
        icon={ShieldCheck}
        count={pendingValidations}
        label={pendingValidations > 1 ? "dossiers à valider" : "dossier à valider"}
        empty="Aucun dossier en attente"
      />
      <Item
        href={`${ROUTES.admin}/deliveries?status=CONFIRMED`}
        icon={Package}
        count={toAssign}
        label={toAssign > 1 ? "livraisons à attribuer" : "livraison à attribuer"}
        empty="Rien à attribuer"
      />
      <Item
        href={`${ROUTES.admin}/deliveries?status=INCIDENT`}
        icon={TriangleAlert}
        count={incidents}
        label={incidents > 1 ? "incidents ouverts" : "incident ouvert"}
        empty="Aucun incident"
        urgent
      />
    </section>
  );
}
