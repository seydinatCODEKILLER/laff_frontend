"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { trackingApi } from "./api";

export function useChangeSlot() {
  const router = useRouter();
  return useMutation({
    mutationFn: trackingApi.changeSlot,
    onSuccess: () => router.refresh(),
  });
}