"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { deliveriesApi } from "./api";
import type { CreateDeliveryPayload } from "./schemas";

export const useCreateDelivery = () =>
  useMutation({
    mutationFn: (v: { shopId: string; payload: CreateDeliveryPayload; idempotencyKey: string }) =>
      deliveriesApi.create(v.shopId, v.payload, v.idempotencyKey),
  });

export const useConfirmDelivery = () =>
  useMutation({
    mutationFn: (v: { shopId: string; deliveryId: string }) =>
      deliveriesApi.confirm(v.shopId, v.deliveryId),
  });

export const useCancelDelivery = () =>
  useMutation({
    mutationFn: (v: { shopId: string; deliveryId: string; reason: string }) =>
      deliveriesApi.cancel(v.shopId, v.deliveryId, v.reason),
  });

/** Prix du trajet entre deux zones, recalculé dès que l'une change */
export const useQuote = (fromZoneId: string | null, toZoneId: string | null) =>
  useQuery({
    queryKey: ["quote", fromZoneId, toZoneId],
    queryFn: ({ signal }) => deliveriesApi.quote(fromZoneId!, toZoneId!, signal),
    enabled: Boolean(fromZoneId && toZoneId),
    staleTime: 5 * 60_000,
    retry: false,
  });
