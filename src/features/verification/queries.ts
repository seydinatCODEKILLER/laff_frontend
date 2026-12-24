"use client";

import { useMutation } from "@tanstack/react-query";
import { verificationApi } from "./api";
import { PartnerType } from "./types";

export const useUploadDocument = () => useMutation({ mutationFn: verificationApi.uploadDocument });

export const useDocumentUrl = () => useMutation({ mutationFn: verificationApi.documentUrl });

export const useReviewPartner = () => useMutation({ mutationFn: verificationApi.review });

export const useAdminDocumentUrl = () =>
  useMutation({
    mutationFn: async (input: {
      targetType: PartnerType;
      targetId: string;
      documentId: string;
    }) => {
      const { documents } = await verificationApi.adminDetails(input);
      const found = documents.find((doc) => doc.id === input.documentId);
      if (!found) throw new Error("Document introuvable");
      return found.url;
    },
  });
