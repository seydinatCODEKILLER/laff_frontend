"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { pricingAdminApi } from "./api";

export const useCreateZone = () => useMutation({ mutationFn: pricingAdminApi.createZone });
export const useUpdateZone = () => useMutation({ mutationFn: pricingAdminApi.updateZone });
export const useSaveTariff = () => useMutation({ mutationFn: pricingAdminApi.saveTariff });

/** Configuration des créneaux d'une zone (null : dialogue fermé, pas de requête). */
export const useZoneSlotsConfig = (zoneId: string | null) =>
  useQuery({
    queryKey: ["admin-zone-slots", zoneId],
    queryFn: () => pricingAdminApi.getZoneSlots(zoneId!),
    enabled: Boolean(zoneId),
    staleTime: 0,
    retry: false,
  });

export const useSaveZoneSlots = () => useMutation({ mutationFn: pricingAdminApi.saveZoneSlots });
