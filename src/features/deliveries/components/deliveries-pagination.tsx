import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DeliveriesPaginationProps {
  page: number;
  total: number;
  perPage: number;
  /** Construit le lien d'une page donnée, en gardant boutique et filtre */
  hrefFor: (page: number) => string;
}

export function DeliveriesPagination({ page, total, perPage, hrefFor }: DeliveriesPaginationProps) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  if (pages < 2) return null;

  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">
        Page {page} sur {pages}
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={hrefFor(page - 1)} className={buttonVariants({ variant: "outline" })}>
            <ChevronLeft aria-hidden />
            Précédente
          </Link>
        ) : (
          <span
            className={cn(buttonVariants({ variant: "outline" }), "pointer-events-none opacity-50")}
          >
            <ChevronLeft aria-hidden />
            Précédente
          </span>
        )}
        {page < pages ? (
          <Link href={hrefFor(page + 1)} className={buttonVariants({ variant: "outline" })}>
            Suivante
            <ChevronRight aria-hidden />
          </Link>
        ) : (
          <span
            className={cn(buttonVariants({ variant: "outline" }), "pointer-events-none opacity-50")}
          >
            Suivante
            <ChevronRight aria-hidden />
          </span>
        )}
      </div>
    </nav>
  );
}
