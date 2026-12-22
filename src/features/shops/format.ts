const MONTH_YEAR = new Intl.DateTimeFormat("fr-FR", {
  month: "short",
  year: "numeric",
});

/** « Depuis juin 2026 » — appelé côté serveur uniquement. */
export function formatShopSince(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `Depuis ${MONTH_YEAR.format(date)}`;
}