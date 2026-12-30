import { browserApi } from "@/lib/api/browser";

export const adminUsersApi = {
  setActive: async ({ id, isActive }: { id: string; isActive: boolean }) => {
    await browserApi.patch(`/admin/users/${id}`, { isActive });
  },
};