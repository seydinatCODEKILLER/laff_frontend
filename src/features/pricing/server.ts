import "server-only";
import { cache } from "react";
import { api } from "@/lib/api/server";
import type { Zone } from "./types";

export const getZones = cache(async () => (await api.get<Zone[]>("/zones")).data);
