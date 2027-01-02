import "server-only";
import { cache } from "react";
import { api } from "@/lib/api/server";
import type { Zone, ZoneSlots } from "./types";

export const getZones = cache(async () => (await api.get<Zone[]>("/zones")).data);

/**
 * Créneaux proposés par une zone (route publique) : le suivi destinataire
 * s'en sert aussi, sans session — d'où `auth: false`.
 */
export const getZoneSlots = cache(async (zoneId: string) => {
  const { data } = await api.get<ZoneSlots>(`/zones/${encodeURIComponent(zoneId)}/slots`, {
    auth: false,
  });
  return data;
});
