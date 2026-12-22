import { Ban, CircleAlert, Clock } from "lucide-react";
import type { VerificationStatus } from "@/types/common";
import { cn } from "@/lib/utils";

const NOTICES: Partial<
  Record<
    VerificationStatus,
    { message: string; icon: typeof Clock; tone: string; iconTone: string }
  >
> = {
  PENDING: {
    message:
      "Cette boutique est en attente de validation. Vous pourrez créer des livraisons une fois qu'elle sera validée.",
    icon: Clock,
    tone: "border-brand/50 bg-brand/10",
    iconTone: "text-foreground",
  },
  REJECTED: {
    message: "Cette boutique a été refusée. Corrigez vos informations et renvoyez vos documents.",
    icon: CircleAlert,
    tone: "border-destructive/40 bg-destructive/5",
    iconTone: "text-destructive",
  },
  SUSPENDED: {
    message: "Cette boutique est suspendue. Contactez LAFF pour en savoir plus.",
    icon: Ban,
    tone: "border-destructive/40 bg-destructive/5",
    iconTone: "text-destructive",
  },
};

export function ShopStatusNotice({ status }: { status: VerificationStatus }) {
  const notice = NOTICES[status];
  if (!notice) return null;
  const Icon = notice.icon;
  return (
    <div
      role="status"
      className={cn("mb-6 flex items-start gap-2.5 rounded-lg border p-3 text-sm", notice.tone)}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", notice.iconTone)} aria-hidden />
      <p>{notice.message}</p>
    </div>
  );
}
