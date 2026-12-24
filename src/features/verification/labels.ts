import { notFound } from "next/navigation";
import { ROUTES } from "@/config/routes";
import type { DocumentType, PartnerType, ReviewDecision, VehicleType } from "./types";

export const PARTNER_LABELS: Record<PartnerType, { singular: string; plural: string }> = {
  SHOP: { singular: "Boutique", plural: "Boutiques" },
  COURIER: { singular: "Livreur", plural: "Livreurs" },
  COMPANY: { singular: "Société", plural: "Sociétés" },
};

export const DOCUMENT_LABELS: Record<DocumentType, string> = {
  ID_CARD: "Pièce d'identité",
  DRIVING_LICENSE: "Permis de conduire",
  VEHICLE_REGISTRATION: "Carte grise",
  INSURANCE: "Assurance",
  BUSINESS_REGISTRATION: "Registre de commerce ou NINEA",
};

export const VEHICLE_LABELS: Record<VehicleType, string> = {
  BICYCLE: "Vélo",
  MOTORBIKE: "Moto",
  CAR: "Voiture",
  VAN: "Fourgonnette",
  TRUCK: "Camion",
};

export const DECISION_LABELS: Record<ReviewDecision, string> = {
  APPROVED: "Validé",
  REJECTED: "Refusé",
  SUSPENDED: "Suspendu",
};

/** Segment d'URL de chaque type de partenaire */
const SEGMENTS: Record<PartnerType, string> = {
  SHOP: "shop",
  COURIER: "courier",
  COMPANY: "company",
};

export function partnerFromSegment(segment: string): PartnerType {
  const found = (Object.keys(SEGMENTS) as PartnerType[]).find((type) => SEGMENTS[type] === segment);
  if (!found) notFound();
  return found;
}

export const verificationPaths = {
  queue: (type?: PartnerType) =>
    `${ROUTES.admin}/verification${type ? `?type=${SEGMENTS[type]}` : ""}`,
  review: (type: PartnerType, id: string) => `${ROUTES.admin}/verification/${SEGMENTS[type]}/${id}`,
};

export function ageInDays(iso: string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
}

/** « aujourd'hui », « hier », « il y a 3 jours » */
export function ageLabel(iso: string): string {
  const days = ageInDays(iso);
  if (days <= 0) return "aujourd'hui";
  if (days === 1) return "hier";
  return `il y a ${days} jours`;
}

/** Plus un dossier attend, plus il doit se voir : récent, à traiter, en retard */
export type WaitLevel = "fresh" | "waiting" | "late";
export function waitLevel(iso: string): WaitLevel {
  const days = ageInDays(iso);
  if (days <= 1) return "fresh";
  return days <= 3 ? "waiting" : "late";
}
