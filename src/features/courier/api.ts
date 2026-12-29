import { browserApi } from "@/lib/api/browser";
import type { VehicleType } from "@/features/verification/types";
import type { MissionStatusInput } from "./types";

const base = "/couriers/me";

export const courierApi = {
  createProfile: async (vehicleType: VehicleType) => {
    await browserApi.post(base, { vehicleType });
  },
  update: async (input: { vehicleType?: VehicleType; isAvailable?: boolean }) => {
    await browserApi.patch(base, input);
  },
  setZones: async (zoneIds: string[]) => {
    await browserApi.put(`${base}/zones`, { zoneIds });
  },
  acceptProposal: async (id: string) => {
    await browserApi.post(`${base}/proposals/${id}/accept`);
  },
  rejectProposal: async (id: string) => {
    await browserApi.post(`${base}/proposals/${id}/reject`);
  },
  updateStatus: async ({ id, ...body }: { id: string } & MissionStatusInput) => {
    await browserApi.post(`${base}/missions/${id}/status`, body);
  },
  reportIncident: async ({ id, note }: { id: string; note: string }) => {
    await browserApi.post(`${base}/missions/${id}/incident`, { note });
  },
  acceptInvitation: async (companyId: string) => {
    await browserApi.post(`${base}/invitations/${companyId}/accept`);
  },
  declineInvitation: async (companyId: string) => {
    await browserApi.delete(`${base}/invitations/${companyId}`);
  },
  leaveCompany: async () => {
    await browserApi.delete(`${base}/company`);
  },
};
