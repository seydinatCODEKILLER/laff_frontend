"use client";

import { useMutation } from "@tanstack/react-query";
import { verificationApi } from "./api";

export const useUploadDocument = () => useMutation({ mutationFn: verificationApi.uploadDocument });

export const useDocumentUrl = () => useMutation({ mutationFn: verificationApi.documentUrl });
