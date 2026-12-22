import type { VerificationStatus } from "@/types/common";

const NOTICES: Partial<Record<VerificationStatus, string>> = {
  PENDING:
    "Cette boutique est en attente de validation. Vous pourrez créer des livraisons une fois qu'elle sera validée.",
  REJECTED: "Cette boutique a été refusée. Corrigez vos informations et renvoyez vos documents.",
  SUSPENDED: "Cette boutique est suspendue. Contactez LAFF pour en savoir plus.",
};

export function ShopStatusNotice({ status }: { status: VerificationStatus }) {
  const message = NOTICES[status];
  if (!message) return null;
  return (
    <div role="status" className="mb-6 rounded-md border bg-muted/50 p-3 text-sm">
      {message}
    </div>
  );
}
