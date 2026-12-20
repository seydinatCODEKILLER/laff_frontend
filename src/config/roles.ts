export const ROLES = [
  "CLIENT",
  "MERCHANT",
  "COURIER",
  "DELIVERY_COMPANY",
  "ADMIN",
] as const;
export type Role = (typeof ROLES)[number];

export const REGISTRABLE_ROLES = [
  "CLIENT",
  "MERCHANT",
  "COURIER",
  "DELIVERY_COMPANY",
] as const satisfies readonly Role[];

export const ROLE_LABELS: Record<Role, string> = {
  CLIENT: "Client",
  MERCHANT: "Commerçant",
  COURIER: "Livreur",
  DELIVERY_COMPANY: "Entreprise de livraison",
  ADMIN: "Administrateur",
};
