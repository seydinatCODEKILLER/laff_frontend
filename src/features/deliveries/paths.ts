import { ROUTES } from "@/config/routes";

const base = `${ROUTES.merchant}/deliveries`;
const withShop = (path: string, shopId?: string) => (shopId ? `${path}?shop=${shopId}` : path);

export const deliveryPaths = {
  list: (shopId?: string) => withShop(base, shopId),
  create: (shopId?: string) => withShop(`${base}/new`, shopId),
  detail: (shopId: string, deliveryId: string) => `${base}/${shopId}/${deliveryId}`,
};
