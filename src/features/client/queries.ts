"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { clientApi } from "./api";

export function useChangeSlot() {
  const router = useRouter();
  return useMutation({
    mutationFn: clientApi.changeSlot,
    onSuccess: () => router.refresh(),
  });
}
