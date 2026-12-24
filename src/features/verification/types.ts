export type PartnerType = "SHOP" | "COURIER" | "COMPANY";
export type VehicleType = "BICYCLE" | "MOTORBIKE" | "CAR" | "VAN" | "TRUCK";
export type ReviewDecision = "APPROVED" | "REJECTED" | "SUSPENDED";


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

/** Document vu par l'admin : l'URL signée expire au bout de 5 minutes */
export interface AdminDocument extends VerificationDocument {
  url: string;
}

export interface VerificationReview {
  id: string;
  status: ReviewDecision;
  reason: string | null;
  adminId: string;
  createdAt: string;
}

export interface VerificationDetails {
  documents: AdminDocument[];
  reviews: VerificationReview[];
}

/** Un dossier en attente, quel que soit le type de partenaire */
export interface PendingPartner {
  type: PartnerType;
  id: string;
  name: string;
  phone: string;
  vehicle?: VehicleType;
  createdAt: string;
}

/** Dernière décision de LAFF sur un dossier, telle que la voit le propriétaire */
export interface LatestReview {
  status: ReviewDecision;
  reason: string | null;
  createdAt: string;
}