const pad = (n: number) => String(n).padStart(2, "0");

export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => iso(new Date());
export const thisMonth = () => today().slice(0, 7);
export const toDate = (s: string) => new Date(s + "T00:00");
export const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d\d-\d\d$/.test(s);
export const isMonth = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d\d$/.test(s);

export function addDays(s: string, n: number) {
  const d = toDate(s);
  d.setDate(d.getDate() + n);
  return iso(d);
}

export function addMonths(ym: string, n: number) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

/** Whole months from a to b (b - a). */
export function monthDiff(a: string, b: string) {
  const [ay, am] = a.split("-").map(Number);
  const [by, bm] = b.split("-").map(Number);
  return (by - ay) * 12 + (bm - am);
}

export function fmtMonth(ym: string, short = false) {
  return toDate(ym + "-01").toLocaleDateString("en-IN", { month: short ? "short" : "long", year: "numeric" });
}

export function fmtDay(s: string) {
  const t = today();
  if (s === t) return "Today";
  if (s === addDays(t, 1)) return "Tomorrow";
  if (s === addDays(t, -1)) return "Yesterday";
  return toDate(s).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: s.slice(0, 4) === t.slice(0, 4) ? undefined : "numeric",
  });
}

export function fmtTime(t?: string) {
  if (!t) return "";
  const [h0, m] = t.split(":").map(Number);
  const ap = h0 < 12 ? "am" : "pm";
  const h = h0 % 12 || 12;
  return `${h}${m ? ":" + pad(m) : ""} ${ap}`;
}

export function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
