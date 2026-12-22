"use client";

import { useMutation } from "@tanstack/react-query";
import { shopsApi } from "./api";
import type { PickupPointChanges, ShopChanges } from "./diff";
import type { PickupPointValues } from "./schemas";

export const useCreateShop = () => useMutation({ mutationFn: shopsApi.create });

export const useUpdateShop = () =>
  useMutation({
    mutationFn: (v: { shopId: string; changes: ShopChanges }) =>
      shopsApi.update(v.shopId, v.changes),
  });

export const useUploadShopLogo = () =>
  useMutation({
    mutationFn: (v: { shopId: string; file: File }) => shopsApi.uploadLogo(v.shopId, v.file),
  });

export const useCreatePickupPoint = () =>
  useMutation({
    mutationFn: (v: { shopId: string; values: PickupPointValues }) =>
      shopsApi.createPoint(v.shopId, v.values),
  });

export const useUpdatePickupPoint = () =>
  useMutation({
    mutationFn: (v: { shopId: string; pointId: string; changes: PickupPointChanges }) =>
      shopsApi.updatePoint(v.shopId, v.pointId, v.changes),
  });

export const useDeletePickupPoint = () =>
  useMutation({
    mutationFn: (v: { shopId: string; pointId: string }) =>
      shopsApi.deletePoint(v.shopId, v.pointId),
  });
