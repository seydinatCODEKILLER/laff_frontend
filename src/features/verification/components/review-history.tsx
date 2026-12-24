import { Ban, Check, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDocumentDateTime } from "../documents";
import { DECISION_LABELS } from "../labels";
import type { VerificationReview } from "../types";

const STYLES: Record<VerificationReview["status"], { icon: LucideIcon; tone: string }> = {
  APPROVED: { icon: Check, tone: "bg-success/15 text-success" },
  REJECTED: { icon: X, tone: "bg-destructive/10 text-destructive" },
  SUSPENDED: { icon: Ban, tone: "bg-destructive/10 text-destructive" },
};

/** Décisions déjà prises sur ce dossier, la plus récente d'abord */
export function ReviewHistory({ reviews }: { reviews: VerificationReview[] }) {
  if (reviews.length === 0) {
    return <p className="text-sm text-muted-foreground">Aucune décision pour l&apos;instant.</p>;
  }
  return (
    <ol className="space-y-5">
      {reviews.map((review, index) => {
        const { icon: Icon, tone } = STYLES[review.status];
        return (
          <li key={review.id} className="relative flex gap-4">
            {index < reviews.length - 1 && (
              <span
                aria-hidden
                className="absolute top-9 -bottom-5 left-4 border-l-2 border-dashed border-foreground/15"
              />
            )}
            <span
              aria-hidden
              className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", tone)}
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{DECISION_LABELS[review.status]}</p>
              <p className="text-xs text-muted-foreground">
                {formatDocumentDateTime(review.createdAt)}
              </p>
              {review.reason && (
                <p className="mt-2 rounded-lg bg-muted/60 p-3 text-sm">{review.reason}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
