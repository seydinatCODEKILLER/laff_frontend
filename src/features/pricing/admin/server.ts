import "server-only";
import { cache } from "react";
import { api } from "@/lib/api/server";
import type { AdminZone, Tariff } from "./types";

/** Toutes les zones, actives ou non (la route publique /zones ne renvoie que les actives) */
export const getAdminZones = cache(async () => (await api.get<AdminZone[]>("/admin/zones")).data);

export const getTariffs = cache(async () => (await api.get<Tariff[]>("/admin/tariffs")).data);