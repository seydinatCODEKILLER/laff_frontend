import "server-only";
import { cache } from "react";
import type { PaginationMeta } from "@/lib/api/envelope";
import { api } from "@/lib/api/server";
import type { Delivery } from "@/features/deliveries/types";
import { getShops } from "@/features/shops/server";
import { buildActivity, computeKpis, countByStatus, emptyStatusCounts, pickRecent } from "./stats";
import type { MerchantOverview } from "./types";

/** Une page par requête : 100 livraisons récentes par boutique. */
const PAGE_LIMIT = 100;
/** Au-delà, les sections du tableau de bord couvrent les 300 dernières livraisons. */
const WALK_MAX_PAGES = 3;

interface ShopWindow {
  items: Delivery[];
  /** Total exact de la boutique (meta.total), même au-delà de la fenêtre. */
  total: number;
  /** Vrai quand la fenêtre n'a pas tout récupéré. */
  partial: boolean;
}

/** Livraisons récentes d'une boutique : les plus récentes d'abord. */
async function fetchShopWindow(shopId: string): Promise<ShopWindow> {
  let items: Delivery[] = [];
  let total = 0;
  let partial = false;

  for (let page = 1; page <= WALK_MAX_PAGES; page += 1) {
    const { data, meta } = await api.get<Delivery[], PaginationMeta>(
      `/shops/${shopId}/deliveries`,
      { query: { page, limit: PAGE_LIMIT } },
    );
    total = meta?.total ?? data.length;
    items = items.concat(data);
    if (items.length >= total || data.length === 0) break;
    if (page === WALK_MAX_PAGES && items.length < total) partial = true;
  }

  return { items, total, partial };
}

/** Données complètes du tableau de bord marchand, toutes boutiques confondues. */
export const getMerchantOverview = cache(async (): Promise<MerchantOverview> => {
  const shops = await getShops();
  if (shops.length === 0) {
    return {
      shops,
      kpis: computeKpis(emptyStatusCounts(), 0, []),
      byStatus: emptyStatusCounts(),
      recent: [],
      activity: buildActivity([]),
      partial: false,
    };
  }

  const windows = await Promise.all(shops.map((shop) => fetchShopWindow(shop.id)));
  const window = windows.flatMap((result) => result.items);
  const byStatus = countByStatus(window);
  const total = windows.reduce((sum, result) => sum + result.total, 0);
  const recent = pickRecent(
    shops.flatMap((shop, index) =>
      windows[index].items.map((delivery) => ({ delivery, shopName: shop.name })),
    ),
  );

  return {
    shops,
    kpis: computeKpis(byStatus, total, window),
    byStatus,
    recent,
    activity: buildActivity(window),
    partial: windows.some((result) => result.partial),
  };
});