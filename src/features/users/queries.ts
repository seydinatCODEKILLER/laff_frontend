"use client";

import { useMutation } from "@tanstack/react-query";
import { usersApi } from "./api";

export const useUpdateProfile = () => useMutation({ mutationFn: usersApi.updateProfile });
export const useUploadAvatar = () => useMutation({ mutationFn: usersApi.uploadAvatar });
