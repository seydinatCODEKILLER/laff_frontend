import { Badge } from "@/components/ui/badge";
import type { VerificationStatus } from "@/types/common";

const CONFIG: Record<
  VerificationStatus,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
    className?: string;
  }
> = {
  PENDING: { label: "En attente de validation", variant: "secondary" },
  APPROVED: {
    label: "Validée",
    variant: "outline",
    className: "border-transparent bg-brand text-brand-foreground",
  },
  REJECTED: { label: "Refusée", variant: "destructive" },
  SUSPENDED: { label: "Suspendue", variant: "destructive" },
};

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const { label, variant, className } = CONFIG[status];
  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
}
