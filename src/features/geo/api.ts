import { browserApi } from "@/lib/api/browser";
import type { GeoPlace } from "./types";

export const geoApi = {
  /** Recherche d'adresse (proxy maison vers Nominatim, cache côté serveur) */
  search: async (q: string, signal?: AbortSignal) =>
    (await browserApi.get<GeoPlace[]>("/geo/search", { query: { q }, signal })).data,
};