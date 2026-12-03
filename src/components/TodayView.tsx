"use client";

import { useEffect, useState } from "react";
import { fmtDay, fmtTime, thisMonth, today } from "@/lib/dates";
import { money, monthSummary } from "@/lib/money";
import { useStore } from "@/lib/store";
import { EventRow, FixedRow, TodoRow, togglePaid } from "./rows";
import { Empty, Stat } from "./ui";
import { useVibes } from "./vibes";
import { greeting, todayMood } from "@/lib/vibes";

export default function TodayView({ onEdit }: { onEdit: (k: "todo", id: string) => void }) {
  const { data, update, remove } = useStore();
  const vibe = useVibes();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const t = today();
  const ym = thisMonth();
  const cur = data.prefs.cur;
  const s = monthSummary(data, ym);
  const spentToday = data.exp.filter((e) => e.date === t);
  const hm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const next = [...data.ev]
    .filter((e) => e.date > t || (e.date === t && (!e.time || e.time >= hm)))
    .sort((a, b) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? "")))[0];
  const open = data.todo.filter((x) => !x.done);
  const overdue = open.filter((x) => x.due && x.due < t);
  const dueTasks = open.filter((x) => x.due && x.due <= t).sort((a, b) => (a.due ?? "").localeCompare(b.due ?? ""));
  const todaysEvents = data.ev.filter((e) => e.date === t).sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
  const unpaid = s.activeFixed.filter((f) => !f.paid.includes(ym)).sort((a, b) => (a.dueDay ?? 99) - (b.dueDay ?? 99));

  return (
    <section>
      {data.prefs.vibes && (
        <p className="mb-3 text-sm text-mute" suppressHydrationWarning>
          <b className="font-display text-base font-extrabold text-ink"><span className="grayscale">{greeting(now.getHours())}</span></b>{" "}
          <span className="grayscale">{todayMood(open.length, overdue.length)}</span>
        </p>
      )}
      <div className="mb-4 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        <Stat
          invert
          label="Left this month"
          value={money(cur, s.left)}
          sub={s.income ? `${money(cur, s.income)} in · ${money(cur, s.fixed + s.spent)} out` : "Add your income in Money"}
        />
        <Stat
          label="Spent today"
          value={money(cur, spentToday.reduce((a, e) => a + e.amt, 0))}
          sub={`${spentToday.length} ${spentToday.length === 1 ? "entry" : "entries"}`}
        />
        <Stat
          small
          label="Up next"
          value={<span className="line-clamp-2 whitespace-normal">{next ? next.title : "Nothing planned"}</span>}
          sub={next ? `${fmtDay(next.date)}${next.time ? " · " + fmtTime(next.time) : ""}` : "Add something in Schedule"}
        />
        <Stat
          label="Open tasks"
          value={open.length}
          sub={overdue.length ? <b className="text-ink underline">{overdue.length} overdue</b> : "Nothing overdue"}
        />
      </div>

      <div className="grid gap-3.5 md:grid-cols-2 md:gap-6">
        <div className="card">
          <h3 className="section-title">
            Payments due this month
            {unpaid.length > 0 && <span className="ml-2 text-sm font-normal text-mute">{money(cur, s.fixedDue)}</span>}
          </h3>
          {unpaid.length ? (
            <ul>
              {unpaid.map((f) => (
                <FixedRow key={f.id} f={f} ym={ym} cur={cur} onTogglePaid={() => { vibe.paidToggled(f, ym); update("fixed", f.id, { paid: togglePaid(f, ym) }); }} />
              ))}
            </ul>
          ) : (
            <Empty sticker={s.activeFixed.length ? "🧘" : "🫙"}>{s.activeFixed.length ? "All EMIs and bills paid this month. financially iconic." : "No EMIs or bills added yet."}</Empty>
          )}
        </div>

        <div className="card">
          <h3 className="section-title">Today&apos;s schedule</h3>
          {todaysEvents.length ? todaysEvents.map((e) => <EventRow key={e.id} e={e} />) : <Empty sticker="🛋️">Nothing on the calendar today. rest era.</Empty>}
        </div>

        <div className="card md:col-span-2">
          <h3 className="section-title">Due today &amp; overdue</h3>
          {dueTasks.length ? (
            <ul>
              {dueTasks.map((x) => (
                <TodoRow
                  key={x.id}
                  t={x}
                  onToggle={() => { vibe.taskToggled(x); update("todo", x.id, { done: !x.done }); }}
                  onEdit={() => onEdit("todo", x.id)}
                  onDelete={() => remove("todo", x.id)}
                />
              ))}
            </ul>
          ) : (
            <Empty sticker="😌">Nothing due. you&apos;re chilling.{open.length ? ` ${open.length} open task${open.length > 1 ? "s" : ""} without a close deadline.` : ""}</Empty>
          )}
        </div>
      </div>
    </section>
  );
}
