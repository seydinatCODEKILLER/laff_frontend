import { browserApi } from "@/lib/api/browser";
import type { DocumentType, PartnerType, ReviewDecision, VerificationDetails } from "./types";

export const verificationApi = {
  uploadDocument: async (input: {
    targetType: PartnerType;
    targetId: string;
    type: DocumentType;
    file: File;
  }) => {
    const body = new FormData();
    // Le champ "type" doit précéder le fichier pour que multer le lise toujours
    body.append("type", input.type);
    body.append("file", input.file);
    await browserApi.post(`/verification/${input.targetType}/${input.targetId}/documents`, body);
  },

  /** URL signée, valable 5 minutes : à demander au moment du clic, jamais à stocker */
  documentUrl: async (input: { targetType: PartnerType; targetId: string; documentId: string }) =>
    (
      await browserApi.get<{ url: string }>(
        `/verification/${input.targetType}/${input.targetId}/documents/${input.documentId}/url`,
      )
    ).data.url,

  /** Côté admin : renvoie des URLs fraîches, à rappeler au moment d'ouvrir un document */
  adminDetails: async (input: { targetType: PartnerType; targetId: string }) =>
    (
      await browserApi.get<VerificationDetails>(
        `/admin/verification/${input.targetType}/${input.targetId}`,
      )
    ).data,

  review: async (input: {
    targetType: PartnerType;
    targetId: string;
    status: ReviewDecision;
    reason?: string;
  }) => {
    const { targetType, targetId, ...body } = input;
    await browserApi.patch(`/admin/verification/${targetType}/${targetId}`, body);
  },
};
