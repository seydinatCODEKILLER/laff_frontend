export const SESSION = {
  accessCookie: "laff_access",
  refreshCookie: "laff_refresh",
  accessMaxAge: 14 * 60,
  refreshMaxAge: 30 * 24 * 60 * 60,
} as const;

export const API = {
  timeoutMs: 10_000,
} as const;
