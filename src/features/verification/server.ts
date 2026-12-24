import "server-only";
import { cache } from "react";
import { api } from "@/lib/api/server";
import type {
  LatestReview,
  PartnerType,
  PendingPartner,
  VehicleType,
  VerificationDetails,
  VerificationDocument,
} from "./types";
import { isApiError } from "@/lib/api/errors";
import { notFound } from "next/navigation";

interface PendingResponse {
  shops: { id: string; name: string; phone: string; createdAt: string }[];
  couriers: {
    id: string;
    vehicleType: VehicleType;
    createdAt: string;
    user: { firstName: string; lastName: string; phone: string };
  }[];
  companies: { id: string; name: string; phone: string; createdAt: string }[];
}

/** Réservé au propriétaire : le backend répond 404 aux autres membres */
export const getVerificationDocuments = cache(async (targetType: PartnerType, targetId: string) => {
  const { data } = await api.get<VerificationDocument[]>(
    `/verification/${targetType}/${targetId}/documents`,
  );
  return data;
});

/** File d'attente des validations, les plus anciennes d'abord */
export const getPendingPartners = cache(async (): Promise<PendingPartner[]> => {
  const { data } = await api.get<PendingResponse>("/admin/verification/pending");
  return [
    ...data.shops.map((shop) => ({ ...shop, type: "SHOP" as const })),
    ...data.couriers.map((courier) => ({
      type: "COURIER" as const,
      id: courier.id,
      name: `${courier.user.firstName} ${courier.user.lastName}`,
      phone: courier.user.phone,
      vehicle: courier.vehicleType,
      createdAt: courier.createdAt,
    })),
    ...data.companies.map((company) => ({ ...company, type: "COMPANY" as const })),
  ].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
});

export const getVerificationDetails = cache(async (targetType: PartnerType, targetId: string) => {
  try {
    return (await api.get<VerificationDetails>(`/admin/verification/${targetType}/${targetId}`))
      .data;
  } catch (error) {
    if (isApiError(error) && (error.status === 400 || error.status === 404)) notFound();
    throw error;
  }
});

/** Réservé au propriétaire. Null tant que LAFF n'a rien décidé. */
export const getLatestReview = cache(async (targetType: PartnerType, targetId: string) => {
  const { data } = await api.get<LatestReview | null>(
    `/verification/${targetType}/${targetId}/documents/review`,
  );
  return data;
});