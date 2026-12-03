"use client";

import { useState } from "react";
import { fmtDay, thisMonth, toDate, today } from "@/lib/dates";
import { fmtKm, fmtMins, monthSummary, streak, weekSummary } from "@/lib/fitness";
import { parseAmount } from "@/lib/money";
import { useStore } from "@/lib/store";
import { WORKOUT_KINDS, type Workout, type WorkoutKind } from "@/lib/types";
import { DeleteIcon, EditIcon, Empty, FormActions, FormCard, IconButton, Meter, Stat } from "./ui";
import { useVibes } from "./vibes";

const PAGE = 30;
const sortW = (a: Workout, b: Workout) => b.date.localeCompare(a.date) || (b.at ?? 0) - (a.at ?? 0);

export default function FitnessView() {
  const { data, add, update, remove, setPrefs } = useStore();
  const vibe = useVibes();
  const t = today();
  const blank = { kind: "Gym" as WorkoutKind, date: t, mins: "", km: "", note: "" };
  const [f, setF] = useState(blank);
  const [editId, setEditId] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE);

  const submit = () => {
    const mins = Math.max(0, Math.round(parseAmount(f.mins) || 0));
    const km = parseAmount(f.km);
    const item = { kind: f.kind, date: f.date || t, mins, km: km > 0 ? km : undefined, note: f.note.trim() };
    if (editId) update("fit", editId, item); else { vibe.workoutLogged(item.date); add("fit", item); }
    setF({ ...blank, kind: f.kind });
    setEditId(null);
  };

  const startEdit = (w: Workout) => {
    setEditId(w.id);
    setF({ kind: w.kind, date: w.date, mins: w.mins ? String(w.mins) : "", km: w.km ? String(w.km) : "", note: w.note });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const wk = weekSummary(data.fit, t);
  const mo = monthSummary(data.fit, thisMonth());
  const run = streak(data.fit, t);
  const goal = data.prefs.fitGoal;
  const activeDates = new Set(data.fit.map((w) => w.date));

  const list = [...data.fit].sort(sortW);
  const visible = list.slice(0, shown);
  const groups = visible.reduce<Record<string, Workout[]>>((a, w) => ((a[w.date] ??= []).push(w), a), {});

  return (
    <section>
      <FormCard onSubmit={submit} grid>
        <label className="label">Activity
          <select className="input" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as WorkoutKind })}>
            {WORKOUT_KINDS.map((k) => <option key={k}>{k}</option>)}
          </select>
        </label>
        <label className="label">Date<input type="date" className="input" required max={t} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
        <label className="label">Minutes<input className="input" inputMode="numeric" placeholder="e.g. 60" value={f.mins} onChange={(e) => setF({ ...f, mins: e.target.value })} /></label>
        <label className="label">Distance (km)<input className="input" inputMode="decimal" placeholder="Optional" value={f.km} onChange={(e) => setF({ ...f, km: e.target.value })} /></label>
        <label className="label col-span-2 md:col-span-3">What did you do?<input className="input" maxLength={140} placeholder="e.g. Chest + triceps, 5×5 squats" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
        <FormActions editing={!!editId} label="Log workout" onCancel={() => { setEditId(null); setF(blank); }} />
      </FormCard>

      <div className="mb-5 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        <Stat invert label="This week" value={`${wk.activeDays} ${wk.activeDays === 1 ? "day" : "days"}`} sub={goal ? `Goal ${goal} ${goal === 1 ? "day" : "days"} a week` : `${wk.sessions} ${wk.sessions === 1 ? "session" : "sessions"}`} />
        <Stat label="Time this week" value={fmtMins(wk.mins)} sub={wk.km ? fmtKm(wk.km) : "Minutes logged"} />
        <Stat label="Streak" value={`${run} ${run === 1 ? "day" : "days"}`} sub={activeDates.has(t) ? "Done today" : run ? "Log today to keep it" : "Log a workout to start"} />
        <Stat label="This month" value={`${mo.sessions}`} sub={`${mo.sessions === 1 ? "session" : "sessions"}${mo.mins ? " · " + fmtMins(mo.mins) : ""}`} />
      </div>

      <div className="card mb-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="section-title mb-0">This week</h3>
          <label className="flex items-center gap-2 text-sm text-mute">
            Goal
            <select className="input min-h-9 w-auto py-1" value={goal} onChange={(e) => setPrefs({ fitGoal: Number(e.target.value) })}>
              <option value={0}>None</option>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n} {n === 1 ? "day" : "days"}/week</option>)}
            </select>
          </label>
        </div>
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {wk.days.map((d) => {
            const on = activeDates.has(d);
            return (
              <div
                key={d}
                className={`flex flex-col items-center rounded-xl py-2 leading-tight ${on ? "bg-ink text-bg" : "bg-panel2"} ${d > t ? "opacity-45" : ""}`}
                aria-label={`${fmtDay(d)}: ${on ? "worked out" : "no workout"}`}
              >
                <small className={`text-[12px] font-medium ${on ? "" : "text-mute"}`}>{toDate(d).toLocaleDateString("en-IN", { weekday: "short" })}</small>
                <span className={`num text-base sm:text-xl ${d === t ? "underline underline-offset-4" : ""}`}>{toDate(d).getDate()}</span>
              </div>
            );
          })}
        </div>
        {goal > 0 && (
          <>
            <Meter pct={(wk.activeDays / goal) * 100} />
            <p className="mt-1.5 text-sm text-mute">
              {wk.activeDays >= goal ? "Weekly goal reached. built different 🏆" : `${goal - wk.activeDays} more ${goal - wk.activeDays === 1 ? "day" : "days"} to reach your goal.`}
            </p>
          </>
        )}
      </div>

      <div className="card">
        <h3 className="section-title">History</h3>
        {list.length ? (
          <>
            {Object.entries(groups).map(([d, ws]) => (
              <div key={d} className="mb-3 last:mb-0">
                <h4 className="text-sm font-semibold text-mute">{fmtDay(d)}</h4>
                <ul>
                  {ws.map((w) => (
                    <li key={w.id} className="flex items-center gap-2 border-b border-line py-2 last:border-0">
                      <div className="flex-1">
                        <span className="font-semibold">{w.kind}</span>
                        {w.note && <span className="text-mute"> · {w.note}</span>}
                        {(w.mins > 0 || w.km) && (
                          <small className="block text-sm text-mute">{[w.mins ? fmtMins(w.mins) : null, w.km ? fmtKm(w.km) : null].filter(Boolean).join(" · ")}</small>
                        )}
                      </div>
                      <IconButton label="Edit" onClick={() => startEdit(w)}><EditIcon /></IconButton>
                      <IconButton label="Delete" onClick={() => remove("fit", w.id)}><DeleteIcon /></IconButton>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {list.length > shown && (
              <button className="btn btn-ghost mt-2 w-full" onClick={() => setShown(shown + PAGE)}>Show older</button>
            )}
          </>
        ) : (
          <Empty sticker="🛌">No workouts yet. the gym arc starts today? Log a session, run or walk above.</Empty>
        )}
      </div>
    </section>
  );
}
