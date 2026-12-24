"use client";

import { useMutation } from "@tanstack/react-query";
import { pricingAdminApi } from "./api";

export const useCreateZone = () => useMutation({ mutationFn: pricingAdminApi.createZone });
export const useUpdateZone = () => useMutation({ mutationFn: pricingAdminApi.updateZone });
export const useSaveTariff = () => useMutation({ mutationFn: pricingAdminApi.saveTariff });