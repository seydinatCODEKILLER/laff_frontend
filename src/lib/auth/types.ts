import type { Role } from "@/config/roles";

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

export interface SessionUser {
  id: string;
  phone: string;
  email: string | null;
  firstName: string;
  lastName: string;
  role: Role;
  avatarUrl: string | null;
  isActive: boolean;
  emailVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
