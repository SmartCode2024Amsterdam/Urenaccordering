// Alle datums worden in UTC berekend om DST-verrassingen te voorkomen.

// Maandag 00:00 UTC van de week waarin `date` valt.
export function mondayOf(date = new Date()) {
  const d = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
  const day = d.getUTCDay(); // 0 = zondag ... 6 = zaterdag
  const diff = day === 0 ? -6 : 1 - day; // schuif naar maandag
  d.setUTCDate(d.getUTCDate() + diff);
  return d;
}

// ISO-weeknummer + jaar.
export function isoWeek(date) {
  const d = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
  const dayNum = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dayNum + 3);
  const firstThursday = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  const firstDayNum = (firstThursday.getUTCDay() + 6) % 7;
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDayNum + 3);
  const week =
    1 + Math.round((d - firstThursday) / (7 * 24 * 3600 * 1000));
  return { week, year: d.getUTCFullYear() };
}

export function weekLabel(date) {
  const { week, year } = isoWeek(date);
  return `Week ${week} · ${year}`;
}

export function formatDate(date) {
  return new Intl.DateTimeFormat("nl-NL", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

// De 7 datums (ma t/m zo) van een week, gegeven de maandag.
export function dayDates(monday) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setUTCDate(d.getUTCDate() + i);
    return d;
  });
}

export const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
export const DAY_LABELS = ["Ma", "Di", "Wo", "Do", "Vr", "Za", "Zo"];
