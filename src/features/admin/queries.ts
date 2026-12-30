"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { adminUsersApi } from "./api";

export function useSetUserActive() {
  const router = useRouter();
  return useMutation({
    mutationFn: adminUsersApi.setActive,
    onSuccess: () => router.refresh(),
  });
}