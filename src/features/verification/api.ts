import { browserApi } from "@/lib/api/browser";
import type { DocumentType, PartnerType } from "./types";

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
};
