export function dateKey(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function sleep({ start, end, awake }) {
  if (!start || !end) return null;
  const min = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  return (((min(end) - min(start) + 1440) % 1440) - Number(awake || 0)) / 60;
}
export function duration(h) {
  if (h == null) return "—";
  const m = Math.round(h * 60);
  return Math.floor(m / 60) + "h " + (m % 60) + "m";
}
export const avg = (a) =>
  a.length ? a.reduce((s, n) => s + n, 0) / a.length : null;
export const fresh = () => ({
  habits: [
    { id: "move", name: "Exercise", unit: "minutes" },
    { id: "read", name: "Reading", unit: "minutes" },
    { id: "work", name: "Deep work", unit: "hours" },
    { id: "quiet", name: "Meditation", unit: "minutes" },
  ],
  logs: {},
});
export function sample() {
  const db = fresh();
  const hours = [
    6.4, 7.3, 6.9, 8.2, 7.6, 6.1, 7.2, 8.5, 7.8, 7, 8.1, 7.5, 8.4, 8,
  ];
  for (let j = 0; j < 42; j++) {
    const i = j % 14,
      m = 420 - Math.round(hours[i] * 60) + 1440;
    const log = {
      start:
        String(Math.floor(m / 60) % 24).padStart(2, "0") +
        ":" +
        String(m % 60).padStart(2, "0"),
      end: "07:00",
      productivity: [5, 7, 6, 9, 7, 4, 6, 8, 9, 5, 7, 6, 9, 9][i],
      energy: [7, 8, 6, 9, 8, 5, 7, 9, 8, 6, 8, 7, 9, 8][i],
      mood: [8, 7, 8, 9, 7, 6, 8, 8, 9, 7, 9, 8, 8, 9][i],
      quality: Math.round(hours[i]),
    };
    db.habits.forEach(({ id }, k) => {
      log[id] = ((j + 3) * (k + 2)) % 11 < 3 ? 0 : [30, 20, 3, 10][k];
    });
    db.logs[dateKey(j - 41)] = log;
  }
  return db;
}
export function groups(rows, outcome = "productivity") {
  return Array.from({ length: 6 }, (_, i) => {
    const values = rows
      .filter(
        (r) =>
          r.sleep != null &&
          Math.max(0, Math.min(5, Math.floor(r.sleep) - 5)) === i &&
          r[outcome] != null,
      )
      .map((r) => r[outcome]);
    return {
      label: ["Under 6h", "6–7h", "7–8h", "8–9h", "9–10h", "10h+"][i],
      n: values.length,
      value: avg(values),
    };
  });
}
