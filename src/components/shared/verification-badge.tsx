import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { VerificationStatus } from "@/types/common";

const CONFIG: Record<VerificationStatus, { label: string; className: string }> = {
  PENDING: {
    label: "En attente de validation",
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  APPROVED: { label: "Validée", className: "bg-success/10 text-success" },
  REJECTED: { label: "Refusée", className: "bg-destructive/10 text-destructive" },
  SUSPENDED: { label: "Suspendue", className: "bg-destructive/10 text-destructive" },
};

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const { label, className } = CONFIG[status];
  return (
    <Badge variant="outline" className={cn("gap-1.5 border-transparent px-2.5 py-1", className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {label}
    </Badge>
  );
}