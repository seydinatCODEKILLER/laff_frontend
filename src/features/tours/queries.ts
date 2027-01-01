"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toursApi, type SuggestionsInput } from "./api";

/** Suggestions recalculées à chaque changement de critères. */
export const useSuggestions = (input: SuggestionsInput, enabled: boolean) =>
  useQuery({
    queryKey: ["tour-suggestions", input],
    queryFn: ({ signal }) => toursApi.suggestions(input, signal),
    enabled,
    retry: false,
    staleTime: 0,
  });

export const useCreateTour = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: toursApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tour-suggestions"] });
      router.refresh();
    },
  });
};

export const useReorderStops = () => {
  const router = useRouter();
  return useMutation({
    mutationFn: ({ tourId, deliveryIds }: { tourId: string; deliveryIds: string[] }) =>
      toursApi.reorder(tourId, deliveryIds),
    onSuccess: () => router.refresh(),
  });
};

export const useRemoveStop = () => {
  const router = useRouter();
  return useMutation({
    mutationFn: ({ tourId, deliveryId }: { tourId: string; deliveryId: string }) =>
      toursApi.removeStop(tourId, deliveryId),
    onSuccess: () => router.refresh(),
  });
};

export const useCancelTour = () => {
  const router = useRouter();
  return useMutation({
    mutationFn: (tourId: string) => toursApi.cancel(tourId),
    onSuccess: () => router.refresh(),
  });
};

/** Candidats à l'attribution, chargés à l'ouverture du panneau. */
export const useTourCandidates = (tourId: string, enabled: boolean) =>
  useQuery({
    queryKey: ["tour-candidates", tourId],
    queryFn: ({ signal }) => toursApi.tourCandidates(tourId, signal),
    enabled,
    retry: false,
    staleTime: 0,
  });

export const useProposeTour = () => useMutation({ mutationFn: toursApi.propose });

/** Collecte groupée d'une tournée : tous les arrêts restants d'un coup. */
export const usePickupTour = () => {
  const router = useRouter();
  return useMutation({
    mutationFn: ({
      tourId,
      cashCollected,
    }: {
      tourId: string;
      cashCollected?: boolean;
    }) => toursApi.pickupAll(tourId, cashCollected),
    onSuccess: () => router.refresh(),
  });
};
