import "server-only";
import { cache } from "react";
import { isApiError } from "@/lib/api/errors";
import { api } from "@/lib/api/server";
import type { CourierProfile, Mission, Proposal } from "./types";

/** null tant que le livreur n'a pas créé son profil (le backend répond 404) */
export const getCourier = cache(async (): Promise<CourierProfile | null> => {
  try {
    const { data } = await api.get<CourierProfile>("/couriers/me");
    return data;
  } catch (error) {
    if (isApiError(error) && error.status === 404) return null;
    throw error;
  }
});

export const getProposals = cache(async () => {
  const { data } = await api.get<Proposal[]>("/couriers/me/proposals");
  return data;
});

export const getMissions = cache(async () => {
  const { data } = await api.get<Mission[]>("/couriers/me/missions");
  return data;
});
