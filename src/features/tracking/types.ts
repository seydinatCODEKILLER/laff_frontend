export type TrackingStatus =
  | "NEW"
  | "PENDING_CONFIRMATION"
  | "CONFIRMED"
  | "ASSIGNED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "CANCELLED"
  | "INCIDENT";

export type TrackingSlot = "MORNING" | "AFTERNOON" | "EVENING";

/** Ce que le backend expose publiquement : volontairement peu de choses */
export interface TrackedDelivery {
  id: string;
  reference: string;
  status: TrackingStatus;
  mode: "STANDARD" | "ECONOMY";
  scheduledDate: string | null;
  slot: TrackingSlot | null;
  deliveryCode: string | null;
  recipientName: string;
  dropoffAddress: string;
  fromZone: { name: string };
  toZone: { name: string };
  toZoneId: string;
  history: { status: TrackingStatus; createdAt: string }[];
}
