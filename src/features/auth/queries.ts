"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "./api";

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: authApi.login, onSuccess: () => queryClient.clear() });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: authApi.register, onSuccess: () => queryClient.clear() });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: authApi.logout, onSettled: () => queryClient.clear() });
}

export const useForgotPassword = () => useMutation({ mutationFn: authApi.forgotPassword });
export const useResetPassword = () => useMutation({ mutationFn: authApi.resetPassword });
export const useSendEmailCode = () => useMutation({ mutationFn: authApi.sendEmailCode });
export const useVerifyEmail = () => useMutation({ mutationFn: authApi.verifyEmail });
