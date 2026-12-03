"use client";

import { useEffect, useState } from "react";
import { addMonths, fmtDay, fmtMonth, thisMonth, today } from "@/lib/dates";
import { fixedActive, fixedEnd, incomeCounts, money, monthSummary, parseAmount, remainingInstalments } from "@/lib/money";
import { useStore } from "@/lib/store";
import { CURRENCIES, EXPENSE_CATS, FIXED_KINDS, INCOME_SOURCES, type FixedKind } from "@/lib/types";
import { FixedRow, togglePaid } from "./rows";
import { DeleteIcon, EditIcon, Empty, FormActions, FormCard, IconButton, Meter, Stat } from "./ui";
import { useVibes } from "./vibes";

type Sub = "overview" | "expenses" | "income" | "fixed";
const SUBS: { id: Sub; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "expenses", label: "Expenses" },
  { id: "income", label: "Income" },
  { id: "fixed", label: "EMIs & bills" },
];
const shade = (cat: string) => EXPENSE_CATS.find((c) => c.name === cat)?.shade ?? "#4d4d4d";

export default function MoneyView() {
  const [sub, setSub] = useState<Sub>("overview");
  const [ym, setYm] = useState(thisMonth);
  return (
    <section>
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="grid grid-cols-4 gap-1 rounded-2xl bg-panel p-1 md:flex">
          {SUBS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={sub === s.id}
              onClick={() => setSub(s.id)}
              className={`min-h-10 cursor-pointer rounded-xl px-1 text-[13px] font-semibold sm:px-4 sm:text-sm ${sub === s.id ? "bg-ink text-bg" : "text-mute hover:text-ink"}`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between rounded-2xl bg-panel p-1 md:min-w-[300px]">
          <button className="icon-btn size-10 text-xl" aria-label="Previous month" onClick={() => setYm(addMonths(ym, -1))}>‹</button>
          <button className="font-display text-base font-extrabold sm:text-[17px]" onClick={() => setYm(thisMonth())} title="Go to this month">
            {fmtMonth(ym)}
          </button>
          <button className="icon-btn size-10 text-xl" aria-label="Next month" onClick={() => setYm(addMonths(ym, 1))}>›</button>
        </div>
      </div>
      {sub === "overview" && <Overview ym={ym} go={setSub} />}
      {sub === "expenses" && <Expenses ym={ym} />}
      {sub === "income" && <IncomeTab ym={ym} />}
      {sub === "fixed" && <FixedTab ym={ym} />}
    </section>
  );
}

/* ================= Overview ================= */

function Overview({ ym, go }: { ym: string; go: (s: Sub) => void }) {
  const { data, setPrefs, update } = useStore();
  const vibe = useVibes();
  const cur = data.prefs.cur;
  const s = monthSummary(data, ym);
  const budget = data.prefs.budget;
  const [budgetText, setBudgetText] = useState(budget ? String(budget) : "");
  useEffect(() => setBudgetText(budget ? String(budget) : ""), [budget]);

  const cats = Object.entries(
    data.exp.filter((e) => e.date.startsWith(ym)).reduce<Record<string, number>>((a, e) => ((a[e.cat] = (a[e.cat] ?? 0) + e.amt), a), {}),
  ).sort((a, b) => b[1] - a[1]);

  const emis = data.fixed.filter((f) => f.kind === "EMI" && f.months);
  const owed = emis.reduce((a, f) => a + (remainingInstalments(f, ym) ?? 0) * f.amt, 0);
  const total = Math.max(s.income, s.fixed + s.spent, 1);
  const seg = (n: number) => `${Math.max(0, (n / total) * 100)}%`;

  return (
    <>
      <div className="mb-3 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        <Stat invert label="Left over" value={money(cur, s.left)} sub={s.saveRate !== null ? `${s.saveRate}% of income` : "Add income to see this"} />
        <Stat label="Income" value={money(cur, s.income)} sub={<button className="underline underline-offset-2" onClick={() => go("income")}>Manage income</button>} />
        <Stat label="EMIs & bills" value={money(cur, s.fixed)} sub={s.fixedDue > 0 ? `${money(cur, s.fixedDue)} still due` : s.fixed ? "All paid" : "None added"} />
        <Stat label="Spending" value={money(cur, s.spent)} sub={budget ? (s.spent > budget ? `${money(cur, s.spent - budget)} over budget` : `${money(cur, budget - s.spent)} left of budget`) : "No budget set"} />
      </div>

      <div className="card mb-5">
        <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm text-mute">
          <span>Where this month&apos;s money goes</span>
          {s.income > 0 && s.left < 0 && <b className="text-ink">Spending more than you earn</b>}
        </div>
        <div className="flex h-4 overflow-hidden rounded-full bg-line" role="img" aria-label="Income split between EMIs and bills, spending and left over">
          <i style={{ width: seg(s.fixed), background: "#fff" }} />
          <i style={{ width: seg(s.spent), background: "#8a8a8a" }} />
          <i style={{ width: seg(Math.max(0, s.left)), background: "repeating-linear-gradient(45deg,#444 0 5px,#2b2b2b 5px 10px)" }} />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <Legend c="#fff" t={`EMIs & bills ${money(cur, s.fixed)}`} />
          <Legend c="#8a8a8a" t={`Spending ${money(cur, s.spent)}`} />
          <Legend c="#444" t={`Left over ${money(cur, Math.max(0, s.left))}`} />
        </div>
      </div>

      <div className="grid gap-3.5 md:grid-cols-2 md:gap-6">
        <div className="card">
          <h3 className="section-title">Spending by category</h3>
          {budget > 0 && (
            <div className="mb-4">
              <Meter pct={(s.spent / budget) * 100} over={s.spent > budget} />
              <p className="mt-1.5 text-sm text-mute">{money(cur, s.spent)} of {money(cur, budget)} budget</p>
            </div>
          )}
          {cats.length ? (
            cats.map(([c, v]) => (
              <div key={c} className="my-2 grid grid-cols-[5.5em_minmax(0,1fr)_auto] items-center gap-2.5 text-sm sm:text-[15px] sm:grid-cols-[7em_minmax(0,1fr)_auto]">
                <span>{c}</span>
                <span className="h-3 overflow-hidden rounded-full bg-line">
                  <i className="block h-full rounded-full" style={{ width: `${s.spent ? (v / s.spent) * 100 : 0}%`, background: shade(c) }} />
                </span>
                <span className="whitespace-nowrap text-right tabular-nums">{money(cur, v)}</span>
              </div>
            ))
          ) : (
            <Empty sticker="🤑">No spending this month yet. who are you?? <button className="underline" onClick={() => go("expenses")}>Add an expense</button></Empty>
          )}
        </div>

        <div className="card">
          <h3 className="section-title">EMIs &amp; bills this month</h3>
          {s.activeFixed.length ? (
            <ul>
              {[...s.activeFixed].sort((a, b) => (a.dueDay ?? 99) - (b.dueDay ?? 99)).map((f) => (
                <FixedRow key={f.id} f={f} ym={ym} cur={cur} onTogglePaid={() => { vibe.paidToggled(f, ym); update("fixed", f.id, { paid: togglePaid(f, ym) }); }} />
              ))}
            </ul>
          ) : (
            <p className="empty">Nothing for this month. <button className="underline" onClick={() => go("fixed")}>Add an EMI or bill</button></p>
          )}
          {owed > 0 && <p className="mt-3 border-t border-line pt-3 text-sm text-mute">Total still owed on EMIs: <b className="text-ink">{money(cur, owed)}</b></p>}
        </div>

        <div className="card md:col-span-2">
          <h3 className="section-title">Settings</h3>
          <div className="grid grid-cols-[minmax(0,1fr)_96px] gap-2.5 sm:flex">
            <label className="label sm:w-56">
              Monthly spending budget
              <input
                className="input"
                inputMode="decimal"
                placeholder="None"
                value={budgetText}
                onChange={(e) => setBudgetText(e.target.value)}
                onBlur={() => setPrefs({ budget: Math.max(0, parseAmount(budgetText) || 0) })}
              />
            </label>
            <label className="label sm:w-28">
              Currency
              <select className="input" value={cur} onChange={(e) => setPrefs({ cur: e.target.value })}>
                {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
          </div>
          <p className="mt-2 text-sm text-mute">The budget covers day-to-day spending only, not EMIs and bills.</p>
        </div>
      </div>
    </>
  );
}

const Legend = ({ c, t }: { c: string; t: string }) => (
  <span className="flex items-center gap-2 text-mute"><i className="size-3 rounded-sm" style={{ background: c }} />{t}</span>
);

/* ================= Expenses ================= */

function Expenses({ ym }: { ym: string }) {
  const { data, add, update, remove } = useStore();
  const vibe = useVibes();
  const cur = data.prefs.cur;
  const blank = { amt: "", cat: "Food", note: "", date: today() };
  const [f, setF] = useState(blank);
  const [editId, setEditId] = useState<string | null>(null);

  const submit = () => {
    const amt = parseAmount(f.amt);
    if (!(amt > 0)) return;
    const item = { amt, cat: f.cat, note: f.note.trim(), date: f.date || today() };
    if (editId) update("exp", editId, item); else { vibe.expenseAdded(item.amt, item.date); add("exp", item); }
    setF({ ...blank, date: f.date, cat: f.cat });
    setEditId(null);
  };

  const list = data.exp.filter((e) => e.date.startsWith(ym)).sort((a, b) => b.date.localeCompare(a.date) || (b.at ?? 0) - (a.at ?? 0));
  const days = list.reduce<Record<string, typeof list>>((a, e) => ((a[e.date] ??= []).push(e), a), {});

  return (
    <>
      <FormCard onSubmit={submit}>
        <label className="label md:w-32">Amount<input className="input" inputMode="decimal" placeholder="0" required value={f.amt} onChange={(e) => setF({ ...f, amt: e.target.value })} /></label>
        <label className="label md:w-44">Category
          <select className="input" value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })}>{EXPENSE_CATS.map((c) => <option key={c.name}>{c.name}</option>)}</select>
        </label>
        <label className="label col-span-2 md:flex-1">Note<input className="input" maxLength={120} placeholder="e.g. Lunch with team" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
        <label className="label md:w-44">Date<input type="date" className="input" required value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
        <FormActions editing={!!editId} label="Add expense" onCancel={() => { setEditId(null); setF(blank); }} />
      </FormCard>

      <div className="card">
        <div className="mb-2 flex justify-between font-display text-lg font-semibold">
          <span>Total</span><span className="tabular-nums">{money(cur, list.reduce((a, e) => a + e.amt, 0))}</span>
        </div>
        {list.length ? (
          Object.entries(days).map(([d, es]) => (
            <div key={d} className="mt-4">
              <h4 className="flex justify-between text-sm font-semibold text-mute">
                <span>{fmtDay(d)}</span><span className="tabular-nums">{money(cur, es.reduce((a, e) => a + e.amt, 0))}</span>
              </h4>
              <ul>
                {es.map((e) => (
                  <li key={e.id} className="flex items-center gap-2 border-b border-line py-2.5 last:border-0">
                    <span className="size-3 shrink-0 rounded-full" style={{ background: shade(e.cat) }} />
                    <div className="flex-1">{e.note || e.cat}<small className="block text-sm text-mute">{e.cat}</small></div>
                    <span className="whitespace-nowrap font-semibold tabular-nums">{money(cur, e.amt)}</span>
                    <IconButton label="Edit" onClick={() => { setEditId(e.id); setF({ amt: String(e.amt), cat: e.cat, note: e.note, date: e.date }); window.scrollTo({ top: 0, behavior: "smooth" }); }}><EditIcon /></IconButton>
                    <IconButton label="Delete" onClick={() => remove("exp", e.id)}><DeleteIcon /></IconButton>
                  </li>
                ))}
              </ul>
            </div>
          ))
        ) : (
          <Empty sticker="🧾">Expenses you add for {fmtMonth(ym)} show up here, grouped by day. the receipts don&apos;t lie.</Empty>
        )}
      </div>
    </>
  );
}

/* ================= Income ================= */

function IncomeTab({ ym }: { ym: string }) {
  const { data, add, update, remove } = useStore();
  const vibe = useVibes();
  const cur = data.prefs.cur;
  const blank = { amt: "", source: "Salary", note: "", date: today(), recurring: true, endMonth: "" };
  const [f, setF] = useState(blank);
  const [editId, setEditId] = useState<string | null>(null);

  const submit = () => {
    const amt = parseAmount(f.amt);
    if (!(amt > 0)) return;
    const item = { amt, source: f.source, note: f.note.trim(), date: f.date || today(), recurring: f.recurring, endMonth: f.recurring && f.endMonth ? f.endMonth : undefined };
    if (editId) update("inc", editId, item); else { add("inc", item); vibe.incomeAdded(); }
    setF(blank);
    setEditId(null);
  };
  const edit = (id: string) => {
    const i = data.inc.find((x) => x.id === id);
    if (!i) return;
    setEditId(id);
    setF({ amt: String(i.amt), source: i.source, note: i.note, date: i.date, recurring: i.recurring, endMonth: i.endMonth ?? "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const counted = data.inc.filter((i) => incomeCounts(i, ym));
  const monthly = counted.filter((i) => i.recurring);
  const oneOff = counted.filter((i) => !i.recurring).sort((a, b) => b.date.localeCompare(a.date));
  const ended = data.inc.filter((i) => i.recurring && i.endMonth && i.endMonth < ym);

  const Row = ({ i }: { i: (typeof data.inc)[number] }) => (
    <li className="flex items-center gap-2 border-b border-line py-2.5 last:border-0">
      <div className="flex-1">
        <span className="font-semibold">{i.note || i.source}</span>
        <small className="block text-sm text-mute">
          {i.source}
          {i.recurring ? ` · every month since ${fmtMonth(i.date.slice(0, 7), true)}${i.endMonth ? ` until ${fmtMonth(i.endMonth, true)}` : ""}` : ` · ${fmtDay(i.date)}`}
        </small>
      </div>
      <span className="whitespace-nowrap font-semibold tabular-nums">{money(cur, i.amt)}</span>
      <IconButton label="Edit" onClick={() => edit(i.id)}><EditIcon /></IconButton>
      <IconButton label="Delete" onClick={() => remove("inc", i.id)}><DeleteIcon /></IconButton>
    </li>
  );

  return (
    <>
      <FormCard grid onSubmit={submit}>
        <label className="label">Amount<input className="input" inputMode="decimal" placeholder="0" required value={f.amt} onChange={(e) => setF({ ...f, amt: e.target.value })} /></label>
        <label className="label">Source
          <select className="input" value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })}>{INCOME_SOURCES.map((s) => <option key={s}>{s}</option>)}</select>
        </label>
        <label className="label col-span-2">Note<input className="input" maxLength={120} placeholder="e.g. Monthly salary" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
        <label className="label">{f.recurring ? "Starting from" : "Date received"}<input type="date" className="input" required value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
        {f.recurring && (
          <label className="label">Ends (optional)<input type="month" className="input" placeholder="YYYY-MM" value={f.endMonth} onChange={(e) => setF({ ...f, endMonth: e.target.value })} /></label>
        )}
        <label className="col-span-2 flex min-h-11 cursor-pointer items-center gap-2.5 text-sm md:col-span-1">
          <input type="checkbox" className="size-5 accent-white" checked={f.recurring} onChange={(e) => setF({ ...f, recurring: e.target.checked })} />
          Every month
        </label>
        <FormActions editing={!!editId} label="Add income" onCancel={() => { setEditId(null); setF(blank); }} />
      </FormCard>

      <div className="grid gap-3.5 md:grid-cols-2 md:gap-6">
        <div className="card">
          <h3 className="section-title flex justify-between"><span>Every month</span><span className="tabular-nums">{money(cur, monthly.reduce((a, i) => a + i.amt, 0))}</span></h3>
          {monthly.length ? <ul>{monthly.map((i) => <Row key={i.id} i={i} />)}</ul> : <p className="empty">Add your salary with &quot;Every month&quot; ticked and it counts automatically each month.</p>}
          {ended.length > 0 && <p className="mt-3 text-sm text-mute">{ended.length} ended income source{ended.length > 1 ? "s" : ""} not counted.</p>}
        </div>
        <div className="card">
          <h3 className="section-title flex justify-between"><span>Extra in {fmtMonth(ym, true)}</span><span className="tabular-nums">{money(cur, oneOff.reduce((a, i) => a + i.amt, 0))}</span></h3>
          {oneOff.length ? <ul>{oneOff.map((i) => <Row key={i.id} i={i} />)}</ul> : <p className="empty">Bonuses, freelance payments and other one-time income go here. Untick &quot;Every month&quot;.</p>}
        </div>
      </div>
    </>
  );
}

/* ================= EMIs & bills ================= */

function FixedTab({ ym }: { ym: string }) {
  const { data, add, update, remove } = useStore();
  const vibe = useVibes();
  const cur = data.prefs.cur;
  const blank = { name: "", kind: "EMI" as FixedKind, amt: "", dueDay: "", startMonth: thisMonth(), months: "", lender: "" };
  const [f, setF] = useState(blank);
  const [editId, setEditId] = useState<string | null>(null);

  const submit = () => {
    const amt = parseAmount(f.amt);
    if (!(amt > 0) || !f.name.trim()) return;
    const due = parseInt(f.dueDay, 10);
    const months = parseInt(f.months, 10);
    const item = {
      name: f.name.trim(), kind: f.kind, amt,
      dueDay: due >= 1 && due <= 31 ? due : undefined,
      startMonth: f.startMonth || thisMonth(),
      months: months > 0 ? months : undefined,
      lender: f.lender.trim(),
    };
    if (editId) update("fixed", editId, item); else add("fixed", { ...item, paid: [] });
    setF(blank);
    setEditId(null);
  };
  const edit = (id: string) => {
    const x = data.fixed.find((i) => i.id === id);
    if (!x) return;
    setEditId(id);
    setF({ name: x.name, kind: x.kind, amt: String(x.amt), dueDay: x.dueDay ? String(x.dueDay) : "", startMonth: x.startMonth, months: x.months ? String(x.months) : "", lender: x.lender ?? "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const active = data.fixed.filter((x) => fixedActive(x, ym)).sort((a, b) => (a.dueDay ?? 99) - (b.dueDay ?? 99));
  const upcoming = data.fixed.filter((x) => x.startMonth > ym);
  const finished = data.fixed.filter((x) => { const e = fixedEnd(x); return e && e < ym; });
  const isEmi = f.kind === "EMI";

  return (
    <>
      <FormCard grid onSubmit={submit}>
        <label className="label col-span-2">Name<input className="input" maxLength={80} required placeholder={isEmi ? "e.g. Bike loan" : "e.g. Netflix"} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label className="label">Type
          <select className="input" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as FixedKind })}>{FIXED_KINDS.map((k) => <option key={k}>{k}</option>)}</select>
        </label>
        <label className="label">Monthly amount<input className="input" inputMode="decimal" placeholder="0" required value={f.amt} onChange={(e) => setF({ ...f, amt: e.target.value })} /></label>
        <label className="label">Due day<input className="input" inputMode="numeric" placeholder="e.g. 5" value={f.dueDay} onChange={(e) => setF({ ...f, dueDay: e.target.value.replace(/\D/g, "").slice(0, 2) })} /></label>
        <label className="label">{isEmi ? "Total months" : "Months (optional)"}<input className="input" inputMode="numeric" placeholder={isEmi ? "e.g. 24" : "Ongoing"} value={f.months} onChange={(e) => setF({ ...f, months: e.target.value.replace(/\D/g, "").slice(0, 3) })} /></label>
        <label className="label col-span-2 md:col-span-1">First month<input type="month" className="input" required placeholder="YYYY-MM" value={f.startMonth} onChange={(e) => setF({ ...f, startMonth: e.target.value })} /></label>
        <label className="label col-span-2 md:col-span-1">{isEmi ? "Bank / lender" : "Note"}<input className="input" maxLength={60} placeholder={isEmi ? "e.g. HDFC" : "Optional"} value={f.lender} onChange={(e) => setF({ ...f, lender: e.target.value })} /></label>
        <FormActions editing={!!editId} label={isEmi ? "Add EMI" : "Add payment"} onCancel={() => { setEditId(null); setF(blank); }} />
      </FormCard>

      <div className="card mb-3.5 md:mb-6">
        <h3 className="section-title flex justify-between"><span>In {fmtMonth(ym, true)}</span><span className="tabular-nums">{money(cur, active.reduce((a, x) => a + x.amt, 0))}</span></h3>
        {active.length ? (
          <ul>
            {active.map((x) => (
              <FixedRow key={x.id} f={x} ym={ym} cur={cur}
                onTogglePaid={() => { vibe.paidToggled(x, ym); update("fixed", x.id, { paid: togglePaid(x, ym) }); }}
                onEdit={() => edit(x.id)} onDelete={() => remove("fixed", x.id)} />
            ))}
          </ul>
        ) : (
          <p className="empty">Add EMIs, rent, subscriptions and insurance here. They count every month automatically, and EMIs stop when the tenure ends.</p>
        )}
        {active.length > 0 && <p className="mt-2 text-sm text-mute">Tap the circle to mark a payment as paid for {fmtMonth(ym, true)}.</p>}
      </div>

      {(upcoming.length > 0 || finished.length > 0) && (
        <div className="grid gap-3.5 md:grid-cols-2 md:gap-6">
          {upcoming.length > 0 && (
            <div className="card">
              <h3 className="section-title">Starting later</h3>
              <ul>{upcoming.map((x) => <FixedRow key={x.id} f={x} ym={x.startMonth} cur={cur} onEdit={() => edit(x.id)} onDelete={() => remove("fixed", x.id)} />)}</ul>
            </div>
          )}
          {finished.length > 0 && (
            <div className="card">
              <h3 className="section-title">Finished</h3>
              <ul>{finished.map((x) => <FixedRow key={x.id} f={x} ym={fixedEnd(x)!} cur={cur} onEdit={() => edit(x.id)} onDelete={() => remove("fixed", x.id)} />)}</ul>
            </div>
          )}
        </div>
      )}
    </>
  );
}
