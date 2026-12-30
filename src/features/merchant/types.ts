import type { Delivery, DeliveryStatus } from "@/features/deliveries/types";
import type { ShopWithPoints } from "@/features/shops/types";

/** Nombre de livraisons par statut (les 9 statuts sont toujours présents). */
export type StatusCounts = Record<DeliveryStatus, number>;

/** Un jour d'activité : livraisons créées et livrées (UTC, comme Dakar). */
export interface ActivityPoint {
  /** AAAA-MM-JJ */
  date: string;
  created: number;
  delivered: number;
}

/** Chiffres clés affichés par le tableau de bord. */
export interface MerchantKpis {
  /** Total exact depuis le début (meta.total de l'API), toutes boutiques. */
  total: number;
  /** NEW + PENDING_CONFIRMATION : le marchand doit confirmer. */
  toConfirm: number;
  /** CONFIRMED : en attente d'un livreur. */
  awaitingCourier: number;
  /** ASSIGNED + PICKED_UP + IN_TRANSIT. */
  enRoute: number;
  delivered: number;
  cancelled: number;
  incidents: number;
  /** Livrées / (livrées + annulées) ; null tant qu'aucune livraison terminée. */
  successRate: number | null;
  /** Annulées / créées ; null tant qu'aucune livraison. */
  cancellationRate: number | null;
  /** Prix moyen des livraisons livrées dans la fenêtre récente ; null si aucune. */
  averagePrice: number | null;
}

/** Livraison récente enrichie du nom de sa boutique. */
export interface RecentDelivery {
  delivery: Delivery;
  shopName: string;
}

/** Données du tableau de bord, agrégées sur toutes les boutiques du marchand. */
export interface MerchantOverview {
  shops: ShopWithPoints[];
  kpis: MerchantKpis;
  byStatus: StatusCounts;
  /** Les 5 plus récentes, toutes boutiques confondues. */
  recent: RecentDelivery[];
  /** Activité des 7 derniers jours. */
  activity: ActivityPoint[];
  /** Vrai quand les compteurs couvrent seulement les 300 dernières livraisons. */
  partial: boolean;
}