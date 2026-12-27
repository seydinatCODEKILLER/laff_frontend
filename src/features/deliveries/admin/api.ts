import { browserApi } from "@/lib/api/browser";
import type { Candidates, ProposalTarget } from "./types";

export const adminDeliveriesApi = {
  candidates: async (deliveryId: string, signal?: AbortSignal) =>
    (await browserApi.get<Candidates>(`/admin/assignments/candidates/${deliveryId}`, { signal }))
      .data,

  propose: async (input: { deliveryId: string } & ProposalTarget) => {
    await browserApi.post("/admin/assignments", input);
  },
};
