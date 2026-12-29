export const PERIODS = [
  { value: "month", label: "Ce mois-ci" },
  { value: "last-month", label: "Mois dernier" },
  { value: "all", label: "Depuis le début" },
] as const;

export type PeriodKey = (typeof PERIODS)[number]["value"];

export const parsePeriod = (value?: string): PeriodKey =>
  PERIODS.find((period) => period.value === value)?.value ?? "month";

const day = (date: Date) => date.toISOString().slice(0, 10);

/** Bornes AAAA-MM-JJ incluses, calculées en UTC comme le backend */
export function periodRange(key: PeriodKey): { from?: string; to?: string } {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  if (key === "month") return { from: day(new Date(Date.UTC(year, month, 1))) };
  if (key === "last-month") {
    return {
      from: day(new Date(Date.UTC(year, month - 1, 1))),
      to: day(new Date(Date.UTC(year, month, 0))),
    };
  }
  return {};
}