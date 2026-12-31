import { ROUTES } from "@/config/routes";

const base = `${ROUTES.client}/deliveries`;

interface ListQuery {
  status?: string;
  page?: number;
}

export const clientPaths = {
  /** Liste filtrée et paginée ; les paramètres vides ne polluent pas l'URL. */
  list: (query: ListQuery = {}) => {
    const params = new URLSearchParams();
    if (query.status) params.set("status", query.status);
    if (query.page && query.page > 1) params.set("page", String(query.page));
    const search = params.toString();
    return search ? `${base}?${search}` : base;
  },
  detail: (deliveryId: string) => `${base}/${deliveryId}`,
};