import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import type { Proposal } from "@/features/courier/types";
import type { Delivery } from "@/features/deliveries/types";
import { isApiError } from "@/lib/api/errors";
import { api } from "@/lib/api/server";
import type { Company, CompanyStats, TeamCourier } from "./types";

export const getCompanies = cache(async () => {
  const { data } = await api.get<Company[]>("/companies");
  return data;
});

export const getCompany = cache(async (id: string) => {
  try {
    return (await api.get<Company>(`/companies/${id}`)).data;
  } catch (error) {
    if (isApiError(error) && (error.status === 400 || error.status === 404)) notFound();
    throw error;
  }
});

export const getTeam = cache(async (id: string) => {
  const { data } = await api.get<TeamCourier[]>(`/companies/${id}/couriers`);
  return data;
});

export const getCompanyProposals = cache(async (id: string) => {
  const { data } = await api.get<Proposal[]>(`/companies/${id}/proposals`);
  return data;
});

/** Les 100 dernières livraisons confiées à la société */
export const getCompanyDeliveries = cache(async (id: string) => {
  const { data } = await api.get<Delivery[]>(`/companies/${id}/deliveries`);
  return data;
});

/** Tableau de bord de la société : activité globale et performance de l'équipe. */
export const getCompanyStats = cache(async (id: string) => {
  const { data } = await api.get<CompanyStats>(`/companies/${id}/stats`);
  return data;
});
