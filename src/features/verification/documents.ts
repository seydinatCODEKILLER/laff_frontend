import type { DocumentType, PartnerType } from "./types";

export const MAX_DOCUMENT_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "application/pdf"];
export const DOCUMENT_ACCEPT = ACCEPTED_TYPES.join(",");

export interface DocumentSlotConfig {
  type: DocumentType;
  title: string;
  description: string;
}

/** Pièces demandées par type de partenaire (le backend en exige au moins une) */
export const DOCUMENT_SLOTS: Partial<Record<PartnerType, DocumentSlotConfig[]>> = {
  SHOP: [
    {
      type: "ID_CARD",
      title: "Pièce d'identité du propriétaire",
      description: "Carte nationale d'identité ou passeport.",
    },
    {
      type: "BUSINESS_REGISTRATION",
      title: "Registre de commerce ou NINEA",
      description: "Prouve que votre commerce existe.",
    },
  ],
};

/** Retourne le message d'erreur, ou null si le fichier est accepté */
export function validateDocument(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type))
    return "Format refusé. Utilisez un JPEG, un PNG ou un PDF.";
  if (file.size > MAX_DOCUMENT_SIZE) return "Fichier trop lourd. 5 Mo maximum.";
  return null;
}

export function formatDocumentDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

const DATE_TIME = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Dakar",
});
export const formatDocumentDateTime = (iso: string) => DATE_TIME.format(new Date(iso));