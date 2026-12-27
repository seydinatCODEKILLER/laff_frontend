"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { adminDeliveriesApi } from "./api";

/** Chargés à l'ouverture du panneau, jamais en avance : la liste change selon les disponibilités */
export const useCandidates = (deliveryId: string, enabled: boolean) =>
  useQuery({
    queryKey: ["candidates", deliveryId],
    queryFn: ({ signal }) => adminDeliveriesApi.candidates(deliveryId, signal),
    enabled,
    retry: false,
    staleTime: 0,
  });

export const usePropose = () => useMutation({ mutationFn: adminDeliveriesApi.propose });