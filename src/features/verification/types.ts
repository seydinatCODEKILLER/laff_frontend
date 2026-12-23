export type PartnerType = "SHOP" | "COURIER" | "COMPANY";

export type DocumentType =
  | "ID_CARD"
  | "DRIVING_LICENSE"
  | "VEHICLE_REGISTRATION"
  | "INSURANCE"
  | "BUSINESS_REGISTRATION";

/** Ce que le backend renvoie au propriétaire : jamais l'URL du fichier */
export interface VerificationDocument {
  id: string;
  type: DocumentType;
  createdAt: string;
}