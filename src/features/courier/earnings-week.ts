import { getHistory, HISTORY_PER_PAGE } from "./server";

const MAX_PAGES = 5;

/** Part du livreur par jour sur 7 jours (UTC, soit l'heure de Dakar). */
export async function getWeekEarnings() {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - (6 - index));
    return {
      key: date.toISOString().slice(0, 10),
      day: date.toLocaleDateString("fr-FR", { weekday: "short", timeZone: "UTC" }),
      earning: 0,
    };
  });

  let partial = true;
  for (let page = 1; page <= MAX_PAGES && partial; page++) {
    const { items, total } = await getHistory(page);
    let recent = false;
    for (const item of items) {
      const key = new Date(item.deliveredAt ?? item.createdAt).toISOString().slice(0, 10);
      if (key >= days[0].key) recent = true;
      const day = days.find((entry) => entry.key === key);
      if (day && item.status === "DELIVERED") day.earning += Number(item.courierEarning ?? 0);
    }
    if (!recent || page * HISTORY_PER_PAGE >= total) partial = false;
  }

  return { data: days.map(({ day, earning }) => ({ day, earning })), partial };
}
