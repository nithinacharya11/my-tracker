"use client";

import { useMemo } from "react";
import { weekSummary, streak } from "@/lib/fitness";
import { fixedActive } from "@/lib/money";
import { useStore } from "@/lib/store";
import type { Fixed, Todo, Workout } from "@/lib/types";
import {
  ALL_DONE, ALL_PAID, EVENT, EXPENSE, EXPENSE_BIG, GOAL_DONE, INCOME, OVER_BUDGET, PAID, STREAK_MILESTONES,
  TASK_ADDED, TASK_DONE, WORKOUT, pick, streakLine, type Line,
} from "@/lib/vibes";

/**
 * Reactions to user actions: a sticker toast for small wins, a full sticker pop for big ones.
 * Call these BEFORE (or alongside) the store change; they look at the data as it was.
 * Everything is a no-op when the user has turned vibes off.
 */
export function useVibes() {
  const { data, showToast, celebrate } = useStore();
  return useMemo(() => {
    const on = data.prefs.vibes;
    const say = (l: Line) => on && showToast(l[1], undefined, l[0]);
    const big = (l: Line) => on && celebrate(l[0], l[1]);
    return {
      taskToggled(t: Todo) {
        if (t.done) return; // un-ticking: no fuss
        const left = data.todo.filter((x) => !x.done && x.id !== t.id).length;
        if (left === 0) big(pick(ALL_DONE)); else say(pick(TASK_DONE));
      },
      taskAdded: () => say(pick(TASK_ADDED)),
      expenseAdded(amt: number, date: string) {
        const budget = data.prefs.budget;
        const before = data.exp.filter((e) => e.date.startsWith(date.slice(0, 7))).reduce((a, e) => a + e.amt, 0);
        if (budget && before <= budget && before + amt > budget) big(OVER_BUDGET);
        else if (amt >= (budget ? budget * 0.1 : 5000)) say(pick(EXPENSE_BIG));
        else say(pick(EXPENSE));
      },
      incomeAdded: () => say(pick(INCOME)),
      paidToggled(f: Fixed, ym: string) {
        if (f.paid.includes(ym)) return; // un-marking
        const unpaid = data.fixed.filter((x) => x.id !== f.id && fixedActive(x, ym) && !x.paid.includes(ym)).length;
        if (unpaid === 0) big(ALL_PAID); else say(pick(PAID));
      },
      eventAdded: () => say(pick(EVENT)),
      workoutLogged(date: string) {
        const after = [...data.fit, { date } as Workout];
        const n = streak(after);
        const goal = data.prefs.fitGoal;
        const daysBefore = weekSummary(data.fit).activeDays;
        const daysAfter = weekSummary(after).activeDays;
        if (n > streak(data.fit) && STREAK_MILESTONES.includes(n)) big(streakLine(n));
        else if (goal && daysBefore < goal && daysAfter >= goal) big(GOAL_DONE);
        else say(pick(WORKOUT));
      },
    };
  }, [data, showToast, celebrate]);
}

/** Bits of black-and-white confetti, flying out from the centre. */
const BITS = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2;
  const r = 110 + (i % 3) * 40;
  return { dx: Math.cos(a) * r, dy: Math.sin(a) * r, rot: (i * 47) % 360, shade: ["#fff", "#bbb", "#777"][i % 3], round: i % 2 === 0 };
});

/** Full-screen sticker for big moments. Rendered once at the app root. */
export function StickerPop() {
  const { pop } = useStore();
  if (!pop) return null;
  return (
    <div key={pop.key} role="status" className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center">
      <div className="backdrop-pop absolute inset-0 bg-black/70" />
      <div className="relative flex flex-col items-center">
        {BITS.map((b, i) => (
          <i
            key={i}
            className={`confetti absolute left-1/2 top-1/2 size-2.5 ${b.round ? "rounded-full" : ""}`}
            style={{ background: b.shade, "--dx": `${b.dx}px`, "--dy": `${b.dy}px`, "--rot": `${b.rot}deg` } as React.CSSProperties}
          />
        ))}
        <span aria-hidden className="sticker-pop text-[88px] leading-none grayscale drop-shadow-[0_6px_0_#000]">{pop.sticker}</span>
        <span className="caption-pop mt-3 max-w-[80vw] rounded-2xl border-2 border-bg bg-ink px-4 py-2 text-center font-display text-lg font-extrabold text-bg shadow-[4px_4px_0_#555]">
          {pop.msg}
        </span>
      </div>
    </div>
  );
}
