import { browserApi } from "@/lib/api/browser";
import type { SessionUser } from "@/lib/auth/types";
import type { ProfileChanges } from "./profile";

export const usersApi = {
  updateProfile: async (changes: ProfileChanges) =>
    (await browserApi.patch<SessionUser>("/users/me", changes)).data,

  uploadAvatar: async (file: File) => {
    const body = new FormData();
    body.append("file", file);
    return (await browserApi.put<SessionUser>("/users/me/avatar", body)).data;
  },
};
