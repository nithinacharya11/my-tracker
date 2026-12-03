import { addDays, toDate, today } from "./dates";
import type { Workout } from "./types";

/** Monday of the week that contains `day`. */
export function weekStart(day: string) {
  return addDays(day, -((toDate(day).getDay() + 6) % 7));
}

/** The seven dates (Mon–Sun) of the week that contains `day`. */
export const weekDays = (day: string) => Array.from({ length: 7 }, (_, i) => addDays(weekStart(day), i));

const sum = (list: Workout[], f: (w: Workout) => number) => list.reduce((a, w) => a + f(w), 0);

export function weekSummary(list: Workout[], day = today()) {
  const days = weekDays(day);
  const inWeek = list.filter((w) => w.date >= days[0] && w.date <= days[6]);
  return {
    days,
    sessions: inWeek.length,
    activeDays: new Set(inWeek.map((w) => w.date)).size,
    mins: sum(inWeek, (w) => w.mins),
    km: sum(inWeek, (w) => w.km ?? 0),
  };
}

export function monthSummary(list: Workout[], ym: string) {
  const inMonth = list.filter((w) => w.date.startsWith(ym));
  return { sessions: inMonth.length, mins: sum(inMonth, (w) => w.mins), km: sum(inMonth, (w) => w.km ?? 0) };
}

/** Days in a row with at least one workout, ending today (or yesterday, if nothing is logged yet today). */
export function streak(list: Workout[], day = today()) {
  const active = new Set(list.map((w) => w.date));
  let d = active.has(day) ? day : addDays(day, -1);
  let n = 0;
  while (active.has(d)) { n++; d = addDays(d, -1); }
  return n;
}

export function fmtMins(m: number) {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return m % 60 ? `${h} h ${m % 60} min` : `${h} h`;
}

export const fmtKm = (km: number) => `${Math.round(km * 10) / 10} km`;
