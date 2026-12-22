import { Badge } from "@/components/ui/badge";
import type { VerificationStatus } from "@/types/common";

const CONFIG: Record<
  VerificationStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  PENDING: { label: "En attente de validation", variant: "secondary" },
  APPROVED: { label: "Validée", variant: "default" },
  REJECTED: { label: "Refusée", variant: "destructive" },
  SUSPENDED: { label: "Suspendue", variant: "destructive" },
};

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const { label, variant } = CONFIG[status];
  return <Badge variant={variant}>{label}</Badge>;
}
