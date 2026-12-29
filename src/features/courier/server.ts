import "server-only";
import { cache } from "react";
import { isApiError } from "@/lib/api/errors";
import { api } from "@/lib/api/server";
import type { CourierProfile, Earnings, HistoryItem, Invitation, Mission, Proposal } from "./types";
import { PaginationMeta } from "@/lib/api/envelope";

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

export const getInvitations = cache(async () => {
  const { data } = await api.get<Invitation[]>("/couriers/me/invitations");
  return data;
});

export const HISTORY_PER_PAGE = 20;

export async function getHistory(page: number) {
  const { data, meta } = await api.get<HistoryItem[], PaginationMeta>("/couriers/me/history", {
    query: { page, limit: HISTORY_PER_PAGE },
  });
  return { items: data, total: meta?.total ?? data.length };
}

export async function getEarnings(range: { from?: string; to?: string }) {
  const { data } = await api.get<Earnings>("/couriers/me/earnings", { query: range });
  return data;
}