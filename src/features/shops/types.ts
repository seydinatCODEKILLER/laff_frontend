import type { VerificationStatus } from "@/types/common";

export interface Shop {
  id: string;
  name: string;
  phone: string;
  logoUrl: string | null;
  status: VerificationStatus;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PickupPoint {
  id: string;
  label: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  zoneId: string | null;
  shopId: string;
}