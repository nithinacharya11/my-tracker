import { addMonths, monthDiff } from "./dates";
import type { Data, Fixed, Income } from "./types";

const nf = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
export const money = (cur: string, n: number) => (n < 0 ? "−" : "") + cur + nf.format(Math.abs(Number(n) || 0));

export const parseAmount = (s: string) => {
  const n = parseFloat(String(s).replace(/[,\s₹$€£]/g, ""));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
};

/* ---------- income ---------- */

export function incomeCounts(i: Income, ym: string) {
  if (!i.recurring) return i.date.startsWith(ym);
  const start = i.date.slice(0, 7);
  return ym >= start && (!i.endMonth || ym <= i.endMonth);
}

/* ---------- fixed payments (EMIs, rent, subscriptions) ---------- */

/** Last month this payment applies, or null if ongoing. */
export const fixedEnd = (f: Fixed) => (f.months ? addMonths(f.startMonth, f.months - 1) : null);

export function fixedActive(f: Fixed, ym: string) {
  if (ym < f.startMonth) return false;
  const end = fixedEnd(f);
  return !end || ym <= end;
}

/** Which instalment number falls in `ym` (1-based). */
export const instalmentNo = (f: Fixed, ym: string) => monthDiff(f.startMonth, ym) + 1;

/** Instalments still to pay, counting from `ym` (inclusive), minus any already marked paid in that range. */
export function remainingInstalments(f: Fixed, ym: string) {
  if (!f.months) return null;
  const end = fixedEnd(f)!;
  if (ym > end) return 0;
  const from = ym < f.startMonth ? f.startMonth : ym;
  const span = monthDiff(from, end) + 1;
  const paidAhead = f.paid.filter((p) => p >= from && p <= end).length;
  return Math.max(0, span - paidAhead);
}

/* ---------- monthly summary ---------- */

export function monthSummary(d: Data, ym: string) {
  const income = d.inc.filter((i) => incomeCounts(i, ym)).reduce((s, i) => s + i.amt, 0);
  const activeFixed = d.fixed.filter((f) => fixedActive(f, ym));
  const fixed = activeFixed.reduce((s, f) => s + f.amt, 0);
  const fixedPaid = activeFixed.filter((f) => f.paid.includes(ym)).reduce((s, f) => s + f.amt, 0);
  const emi = activeFixed.filter((f) => f.kind === "EMI").reduce((s, f) => s + f.amt, 0);
  const spent = d.exp.filter((e) => e.date.startsWith(ym)).reduce((s, e) => s + e.amt, 0);
  const left = income - fixed - spent;
  return {
    income,
    fixed,
    fixedPaid,
    fixedDue: fixed - fixedPaid,
    emi,
    spent,
    left,
    saveRate: income > 0 ? Math.round((left / income) * 100) : null,
    activeFixed,
  };
}
