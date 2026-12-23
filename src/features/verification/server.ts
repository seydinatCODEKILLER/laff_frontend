import "server-only";
import { cache } from "react";
import { api } from "@/lib/api/server";
import type { PartnerType, VerificationDocument } from "./types";

/** Réservé au propriétaire : le backend répond 404 aux autres membres */
export const getVerificationDocuments = cache(async (targetType: PartnerType, targetId: string) => {
  const { data } = await api.get<VerificationDocument[]>(
    `/verification/${targetType}/${targetId}/documents`,
  );
  return data;
});