export type DeliveryStatus =
  | "NEW"
  | "PENDING_CONFIRMATION"
  | "CONFIRMED"
  | "ASSIGNED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "CANCELLED"
  | "INCIDENT";

export type DeliveryMode = "STANDARD" | "ECONOMY";
export type ParcelSize = "SMALL" | "MEDIUM" | "LARGE";
export type TimeSlot = "MORNING" | "AFTERNOON" | "EVENING";
export type CashPayer = "SHOP" | "RECIPIENT";

export interface Delivery {
  id: string;
  reference: string;
  shopId: string;
  pickupPointId: string;
  pickupAddress: string;
  fromZoneId: string;
  toZoneId: string;
  recipientName: string;
  recipientPhone: string;
  dropoffAddress: string;
  parcelDescription: string;
  parcelSize: ParcelSize;
  instructions: string | null;
  mode: DeliveryMode;
  scheduledDate: string | null;
  slot: TimeSlot | null;
  price: number;
  status: DeliveryStatus;
  courierId: string | null;
  cashPayer: CashPayer;
  paidAt: string | null;
  deliveredAt: string | null;
  trackingToken: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryHistoryEntry {
  id: string;
  status: DeliveryStatus;
  note: string | null;
  createdAt: string;
}

export interface DeliveryDetail extends Delivery {
  deliveryCode: string | null;
  history: DeliveryHistoryEntry[];
}

export interface Quote {
  standard: number;
  economy: number;
  currency: "XOF";
}
