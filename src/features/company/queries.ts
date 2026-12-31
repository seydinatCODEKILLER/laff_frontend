"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { companyApi } from "./api";

function useRefresh() {
  const router = useRouter();
  return () => router.refresh();
}

export function useCreateCompany() {
  const router = useRouter();
  return useMutation({
    mutationFn: companyApi.create,
    onSuccess: (company) => router.push(`/company/${company.id}`),
  });
}

export function useUpdateCompany() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: companyApi.update, onSuccess: refresh });
}

export function useSetCompanyZones() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: companyApi.setZones, onSuccess: refresh });
}

export function useInviteCourier() {
  return useMutation({ mutationFn: companyApi.invite });
}

export function useRemoveCourier() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: companyApi.removeCourier, onSuccess: refresh });
}

export function useSetCourierAvailability() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: companyApi.setCourierAvailability,
    onSuccess: refresh,
  });
}

export function useAcceptCompanyProposal() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: companyApi.acceptProposal, onSuccess: refresh });
}

export function useRejectCompanyProposal() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: companyApi.rejectProposal, onSuccess: refresh });
}
