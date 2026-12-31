import type { Role } from "@/config/roles";

export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  verifyEmail: "/verify-email",
  account: "/account",
  client: "/client",
  merchant: "/merchant",
  courier: "/courier",
  company: "/company",
  admin: "/admin",
} as const;

export const ROLE_HOME: Record<Role, string> = {
  CLIENT: ROUTES.client,
  MERCHANT: ROUTES.merchant,
  COURIER: ROUTES.courier,
  DELIVERY_COMPANY: ROUTES.company,
  ADMIN: ROUTES.admin,
};

const ROLE_SPACES: readonly { prefix: string; role: Role }[] = [
  { prefix: ROUTES.client, role: "CLIENT" },
  { prefix: ROUTES.merchant, role: "MERCHANT" },
  { prefix: ROUTES.courier, role: "COURIER" },
  { prefix: ROUTES.company, role: "DELIVERY_COMPANY" },
  { prefix: ROUTES.admin, role: "ADMIN" },
];

const startsWithPath = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

export function requiredRoleFor(pathname: string): Role | null {
  return ROLE_SPACES.find(({ prefix }) => startsWithPath(pathname, prefix))?.role ?? null;
}

const AUTH_PAGES: readonly string[] = [
  ROUTES.login,
  ROUTES.register,
  ROUTES.forgotPassword,
  ROUTES.resetPassword,
];

export const isAuthPage = (pathname: string) => AUTH_PAGES.includes(pathname);

export const isProtectedPath = (pathname: string) =>
  requiredRoleFor(pathname) !== null ||
  startsWithPath(pathname, ROUTES.account) ||
  pathname === ROUTES.verifyEmail;

/** Empêche une redirection vers un autre site après la connexion */
export function safeRedirectPath(next?: string | null): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\"))
    return null;
  if (next === "/api" || next.startsWith("/api/")) return null;
  return next;
}
