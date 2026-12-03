"use client";

import { useState } from "react";
import { addDays, fmtDay, toDate, today } from "@/lib/dates";
import { useStore } from "@/lib/store";
import type { CalEvent } from "@/lib/types";
import { EventRow } from "./rows";
import { Empty, FormActions, FormCard } from "./ui";
import { useVibes } from "./vibes";

const sortEv = (a: CalEvent, b: CalEvent) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? ""));

export default function ScheduleView() {
  const { data, add, update, remove } = useStore();
  const vibe = useVibes();
  const t = today();
  const blank = { title: "", date: t, time: "", end: "", note: "" };
  const [f, setF] = useState(blank);
  const [editId, setEditId] = useState<string | null>(null);
  const [selDay, setSelDay] = useState<string | null>(null);
  const [showPast, setShowPast] = useState(false);

  const submit = () => {
    if (!f.title.trim()) return;
    const item = { title: f.title.trim(), date: f.date || t, time: f.time, end: f.end, note: f.note.trim() };
    if (editId) update("ev", editId, item); else { add("ev", item); vibe.eventAdded(); }
    setF({ ...blank, date: f.date });
    setEditId(null);
  };

  let list = selDay ? data.ev.filter((e) => e.date === selDay) : data.ev.filter((e) => showPast || e.date >= t);
  list = [...list].sort(sortEv);
  if (showPast && !selDay) list.reverse();
  const groups = list.reduce<Record<string, CalEvent[]>>((a, e) => ((a[e.date] ??= []).push(e), a), {});

  return (
    <section>
      <FormCard onSubmit={submit}>
        <label className="label col-span-2 md:flex-1">What<input className="input" required maxLength={120} placeholder="e.g. Dentist appointment" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
        <label className="label col-span-2 md:col-span-1 md:w-44">Date<input type="date" className="input" required value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
        <label className="label md:w-36">Starts<input type="time" className="input" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></label>
        <label className="label md:w-36">Ends<input type="time" className="input" value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} /></label>
        <label className="label col-span-2 md:w-52">Where / note<input className="input" maxLength={120} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
        <FormActions editing={!!editId} label="Add to schedule" onCancel={() => { setEditId(null); setF(blank); }} />
      </FormCard>

      <div className="mb-4 grid grid-cols-7 gap-1 sm:gap-1.5">
        {Array.from({ length: 7 }, (_, i) => {
          const d = addDays(t, i);
          const n = data.ev.filter((e) => e.date === d).length;
          const on = selDay === d;
          return (
            <button
              key={d}
              type="button"
              aria-pressed={on}
              onClick={() => { setSelDay(on ? null : d); if (!on) setF((x) => ({ ...x, date: d })); }}
              className={`flex cursor-pointer flex-col items-center rounded-xl py-2 leading-tight ${on ? "bg-ink text-bg" : "bg-panel"}`}
            >
              <small className={`text-[12px] font-medium sm:text-[13px] ${on ? "" : "text-mute"}`}>{i ? toDate(d).toLocaleDateString("en-IN", { weekday: "short" }) : "Today"}</small>
              <span className="num text-base sm:text-[22px]">{toDate(d).getDate()}</span>
              <em className="min-h-[1.2em] text-[11px] not-italic sm:text-[13px]">{n ? `${n} item${n > 1 ? "s" : ""}` : ""}</em>
            </button>
          );
        })}
      </div>

      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-extrabold sm:text-2xl">{selDay ? fmtDay(selDay) : showPast ? "Everything" : "Coming up"}</h2>
        <button className="btn btn-ghost" onClick={() => (selDay ? setSelDay(null) : setShowPast(!showPast))}>
          {selDay ? "Show all" : showPast ? "Hide past" : "Show past"}
        </button>
      </div>
      <div className="card">
        {list.length ? (
          Object.entries(groups).map(([d, es]) => (
            <div key={d} className="mb-4 last:mb-0">
              <h4 className="text-sm font-semibold text-mute">{fmtDay(d)}</h4>
              {es.map((e) => (
                <EventRow
                  key={e.id}
                  e={e}
                  onEdit={() => { setEditId(e.id); setF({ title: e.title, date: e.date, time: e.time ?? "", end: e.end ?? "", note: e.note ?? "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  onDelete={() => remove("ev", e.id)}
                />
              ))}
            </div>
          ))
        ) : (
          <Empty sticker={selDay ? "🛋️" : "🌴"}>{selDay ? "Nothing planned for this day. free real estate." : "Nothing coming up. Add an appointment, a birthday or a deadline above."}</Empty>
        )}
      </div>
    </section>
  );
}
