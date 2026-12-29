"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { courierApi } from "./api";

/** Les données viennent du serveur : après chaque action on rafraîchit la page */
function useRefresh() {
  const router = useRouter();
  return () => router.refresh();
}

export function useCreateProfile() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: courierApi.createProfile, onSuccess: refresh });
}

export function useUpdateCourier() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: courierApi.update, onSuccess: refresh });
}

export function useSetZones() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: courierApi.setZones, onSuccess: refresh });
}

export function useAcceptProposal() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: courierApi.acceptProposal, onSuccess: refresh });
}

export function useRejectProposal() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: courierApi.rejectProposal, onSuccess: refresh });
}

export function useUpdateMissionStatus() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: courierApi.updateStatus, onSuccess: refresh });
}

export function useReportIncident() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: courierApi.reportIncident, onSuccess: refresh });
}

export function useAcceptInvitation() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: courierApi.acceptInvitation, onSuccess: refresh });
}

export function useDeclineInvitation() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: courierApi.declineInvitation, onSuccess: refresh });
}

export function useLeaveCompany() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: courierApi.leaveCompany, onSuccess: refresh });
}