import "server-only";
import type { PaginationMeta } from "@/lib/api/envelope";
import { api } from "@/lib/api/server";
import type { CompanyTour, CourierTour, PickupPointOption, TourDetail, TourSummary } from "./types";

export async function getPickupPointOptions() {
  const { data } = await api.get<PickupPointOption[]>("/admin/tours/pickup-points");
  return data.filter((point) => point.latitude !== null && point.longitude !== null);
}

export async function getTours(page: number) {
  const { data, meta } = await api.get<TourSummary[], PaginationMeta>("/admin/tours", {
    query: { page, limit: 20 },
  });
  return { tours: data, total: meta?.total ?? data.length };
}

export async function getTour(tourId: string) {
  const { data } = await api.get<TourDetail>(`/admin/tours/${tourId}`);
  return data;
}

/** Tournées actives du livreur connecté (exécution). */
export async function getCourierTours() {
  const { data } = await api.get<CourierTour[]>("/couriers/me/tours");
  return data;
}

/** Tournées actives des livreurs d'une entreprise (suivi gestionnaire). */
export async function getCompanyTours(companyId: string) {
  const { data } = await api.get<CompanyTour[]>(`/companies/${companyId}/tours`);
  return data;
}
