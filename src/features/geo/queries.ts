"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { geoApi } from "./api";

const MIN_QUERY = 3;

/** Recherche d'adresse pendant la saisie : désactivée sous 3 caractères */
export const useAddressSearch = (query: string) =>
  useQuery({
    queryKey: ["geo", "address-search", query.trim().toLowerCase()],
    queryFn: ({ signal }) => geoApi.search(query.trim(), signal),
    enabled: query.trim().length >= MIN_QUERY,
    staleTime: 60 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: false,
    placeholderData: keepPreviousData,
  });

export const GEO_MIN_QUERY = MIN_QUERY;