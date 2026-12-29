import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import type { VerificationStatus } from "../types";

const COPY: Partial<Record<VerificationStatus, string>> = {
  PENDING:
    "Votre société attend la validation de LAFF. Tant qu'elle n'est pas validée, vous ne recevez aucune proposition.",
  REJECTED: "Le dossier a été refusé. Corrigez vos documents pour relancer la validation.",
  SUSPENDED: "Cette société est suspendue. Contactez LAFF.",
};

export function CompanyStatusNotice({
  status,
  documentsHref,
}: {
  status: VerificationStatus;
  documentsHref: string;
}) {
  const message = COPY[status];
  if (!message) return null;
  return (
    <div className="mb-6 flex items-start gap-3 rounded-xl border border-brand/60 bg-brand/15 p-4 text-sm">
      <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p className="flex-1">{message}</p>
      {status !== "SUSPENDED" && (
        <Link href={documentsHref} className="font-medium underline underline-offset-4">
          Mes documents
        </Link>
      )}
    </div>
  );
}
