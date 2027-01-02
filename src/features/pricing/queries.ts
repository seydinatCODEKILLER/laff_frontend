"use client";

import { useQuery } from "@tanstack/react-query";
import { pricingApi } from "./api";

/**
 * Créneaux proposés par une zone de destination : alimente le choix de
 * créneau du formulaire de livraison (mode économique).
 */
export const useZoneSlots = (zoneId: string | null) =>
  useQuery({
    queryKey: ["zone-slots", zoneId],
    queryFn: ({ signal }) => pricingApi.zoneSlots(zoneId!, signal),
    enabled: Boolean(zoneId),
    staleTime: 5 * 60_000,
    retry: false,
  });
