import type {
  CashPayer,
  DeliveryHistoryEntry,
  DeliveryMode,
  DeliveryStatus,
  ParcelSize,
  TimeSlot,
} from "@/features/deliveries/types";

/**
 * Ce que le backend expose dans « mes livraisons » : volontairement
 * allégé (ni code de réception, ni jeton de suivi — le code n'apparaît
 * que dans le détail).
 */
export interface ClientDelivery {
  id: string;
  reference: string;
  status: DeliveryStatus;
  mode: DeliveryMode;
  scheduledDate: string | null;
  slot: TimeSlot | null;
  price: number;
  createdAt: string;
  deliveredAt: string | null;
  recipientName: string;
  dropoffAddress: string;
  shop: { name: string };
  fromZone: { name: string };
  toZone: { name: string };
}

/** Détail d'une livraison adressée au numéro du compte. */
export interface ClientDeliveryDetail extends ClientDelivery {
  parcelDescription: string;
  parcelSize: ParcelSize;
  cashPayer: CashPayer;
  paidAt: string | null;
  deliveryCode: string | null;
  shop: { name: string; phone: string };
  history: DeliveryHistoryEntry[];
   toZoneId: string;
}

/** Chiffres clés du tableau de bord client. */
export interface ClientKpis {
  total: number;
  preparing: number;
  enRoute: number;
  delivered: number;
  issues: number;
}
