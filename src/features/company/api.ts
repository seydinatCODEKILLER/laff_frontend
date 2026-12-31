import { browserApi } from "@/lib/api/browser";
import type { Company } from "./types";

export const companyApi = {
  create: async (input: { name: string; phone: string }) =>
    (await browserApi.post<Company>("/companies", input)).data,
  update: async ({ id, ...input }: { id: string; name: string; phone: string }) => {
    await browserApi.patch(`/companies/${id}`, input);
  },
  setZones: async ({ id, zoneIds }: { id: string; zoneIds: string[] }) => {
    await browserApi.put(`/companies/${id}/zones`, { zoneIds });
  },
  invite: async ({ id, phone }: { id: string; phone: string }) => {
    await browserApi.post(`/companies/${id}/invitations`, { phone });
  },
  removeCourier: async ({ id, courierId }: { id: string; courierId: string }) => {
    await browserApi.delete(`/companies/${id}/couriers/${courierId}`);
  },
  acceptProposal: async (input: { id: string; proposalId: string; courierId: string }) => {
    await browserApi.post(`/companies/${input.id}/proposals/${input.proposalId}/accept`, {
      courierId: input.courierId,
    });
  },
  rejectProposal: async (input: { id: string; proposalId: string }) => {
    await browserApi.post(`/companies/${input.id}/proposals/${input.proposalId}/reject`);
  },
  setCourierAvailability: async ({
    id,
    courierId,
    isAvailable,
  }: {
    id: string;
    courierId: string;
    isAvailable: boolean;
  }) => {
    await browserApi.patch(`/companies/${id}/couriers/${courierId}/availability`, {
      isAvailable,
    });
  },
};
