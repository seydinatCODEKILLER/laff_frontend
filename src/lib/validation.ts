/** Numéro mobile sénégalais : exigé par le backend pour les comptes */
export const PHONE_MOBILE = /^\+2217\d{8}$/;
/** Tout numéro sénégalais (boutiques, entreprises) */
export const PHONE_ANY = /^\+221\d{9}$/;

/** Accepte « 77 123 45 67 », « 221771234567 », « 00221… » et renvoie le format +221… */
export function normalizePhone(value: string): string {
  const compact = value.replace(/[\s.\-()]/g, "");
  if (/^00221\d{9}$/.test(compact)) return `+${compact.slice(2)}`;
  if (/^221\d{9}$/.test(compact)) return `+${compact}`;
  if (/^\d{9}$/.test(compact)) return `+221${compact}`;
  return compact;
}
