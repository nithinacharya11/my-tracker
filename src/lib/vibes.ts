/** Playful lines shown after actions ("vibes"). Each entry is [sticker emoji, caption]. Pure data and helpers. */

export type Line = readonly [sticker: string, msg: string];

export const pick = <T,>(pool: readonly T[]) => pool[Math.floor(Math.random() * pool.length)];

export const TASK_DONE: Line[] = [
  ["✅", "ate and left no crumbs"],
  ["💅", "slay. task obliterated"],
  ["🫡", "understood the assignment"],
  ["🧠", "big brain move"],
  ["😤", "productive era unlocked"],
  ["✨", "one less thing living rent free"],
];

export const ALL_DONE: Line[] = [
  ["🏆", "list cleared. main character energy"],
  ["🌱", "nothing left. go touch grass"],
  ["👑", "all done. iconic behaviour"],
];

export const TASK_ADDED: Line[] = [
  ["📝", "added. future you got this"],
  ["🫶", "noted, bestie"],
  ["📌", "it's on the list, no cap"],
];

export const EXPENSE: Line[] = [
  ["💸", "money said bye"],
  ["🛍️", "treat yourself era"],
  ["🧾", "tracked. financially literate behaviour"],
  ["🫠", "the wallet felt that"],
];

export const EXPENSE_BIG: Line[] = [
  ["💀", "that one hurt ngl"],
  ["😮‍💨", "big spend energy"],
  ["🫣", "we don't talk about this one"],
];

export const OVER_BUDGET: Line = ["🚨", "budget? never heard of her"];

export const INCOME: Line[] = [
  ["🤑", "money printer go brrr"],
  ["💰", "bag secured"],
  ["📈", "stonks"],
];

export const PAID: Line[] = [
  ["🧾", "bill paid. adulting unlocked"],
  ["🫡", "responsible era"],
  ["✔️", "paid. we love to see it"],
];

export const ALL_PAID: Line = ["🏦", "every bill paid. financially iconic"];

export const EVENT: Line[] = [
  ["📅", "locked in, no cap"],
  ["🗓️", "it's in the calendar. it's real now"],
  ["⏰", "see you there"],
];

export const WORKOUT: Line[] = [
  ["💪", "gym arc in progress"],
  ["🏋️", "gains incoming"],
  ["🔥", "built different"],
  ["🥵", "sweat is just progress leaving"],
  ["🏃", "that's cardio, bestie"],
];

export const STREAK_MILESTONES = [3, 7, 14, 21, 30, 50, 75, 100];
export const streakLine = (n: number): Line => ["🔥", `${n}-day streak. you're on fire`];
export const GOAL_DONE: Line = ["🏆", "weekly goal smashed. we're so back"];

export const DELETED: Line[] = [
  ["🗑️", "yeeted"],
  ["👋", "gone. reduced to atoms"],
  ["🫥", "deleted. it never happened"],
];

/** Greeting for the Today tab, by local hour. */
export function greeting(hour: number) {
  if (hour >= 5 && hour < 12) return "gm ☀️";
  if (hour < 17 && hour >= 12) return "afternoon. let's lock in 🔒";
  if (hour < 22 && hour >= 17) return "evening check-in 🌙";
  return "up late? 🦉";
}

/** One-line mood for the Today tab. */
export function todayMood(open: number, overdue: number) {
  if (overdue) return `${overdue} overdue. it's giving procrastination 😬`;
  if (!open) return "nothing on your plate. peace era 🕊️";
  return `${open} open ${open === 1 ? "task" : "tasks"}. we move 🚶`;
}
