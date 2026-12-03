"use client";

import { fmtDay, fmtTime, ordinal, today, thisMonth } from "@/lib/dates";
import { fixedEnd, instalmentNo, money, remainingInstalments } from "@/lib/money";
import type { CalEvent, Fixed, Todo } from "@/lib/types";
import { DeleteIcon, EditIcon, IconButton } from "./ui";

export function EventRow({ e, onEdit, onDelete }: { e: CalEvent; onEdit?: () => void; onDelete?: () => void }) {
  const past = e.date < today();
  return (
    <div className={`grid grid-cols-[4.6em_minmax(0,1fr)_auto] items-start gap-2 border-b border-line py-2.5 last:border-0 sm:grid-cols-[6.5em_minmax(0,1fr)_auto] sm:gap-3 ${past ? "opacity-55" : ""}`}>
      <div className="num whitespace-nowrap text-[15px] leading-tight sm:text-xl">
        {e.time ? fmtTime(e.time) : "All day"}
        {e.end && <small className="block font-sans text-[13px] font-medium text-mute">to {fmtTime(e.end)}</small>}
      </div>
      <div>
        <b className="block font-semibold">{e.title}</b>
        {e.note && <span className="text-sm text-mute">{e.note}</span>}
      </div>
      <div className="flex">
        {onEdit && <IconButton label="Edit" onClick={onEdit}><EditIcon /></IconButton>}
        {onDelete && <IconButton label="Delete" onClick={onDelete}><DeleteIcon /></IconButton>}
      </div>
    </div>
  );
}

export function TodoRow({ t, onToggle, onEdit, onDelete }: { t: Todo; onToggle: () => void; onEdit: () => void; onDelete: () => void }) {
  const overdue = !t.done && !!t.due && t.due < today();
  return (
    <li className="flex items-center gap-2 border-b border-line py-2.5 last:border-0">
      <span className="flex min-h-11 min-w-9 items-center justify-center">
        <button
          type="button"
          onClick={onToggle}
          aria-label={t.done ? "Mark not done" : "Mark done"}
          data-on={t.done}
          className={`tick size-7 shrink-0 cursor-pointer rounded-[9px] border-2 border-ink text-base leading-none text-bg ${t.done ? "bg-ink" : ""}`}
        >
          {t.done ? "✓" : ""}
        </button>
      </span>
      <div className="flex-1">
        <span className={t.done ? "text-mute line-through" : ""}>{t.text}</span>
        {t.pri === "h" && <span className="ml-1.5 rounded-full bg-ink px-2 py-0.5 align-[2px] text-xs font-semibold text-bg">High</span>}
        {t.pri === "l" && <span className="ml-1.5 rounded-full bg-line px-2 py-0.5 align-[2px] text-xs font-semibold text-mute">Low</span>}
        {t.due && (
          <small className={`block text-sm ${overdue ? "font-bold text-ink underline" : "text-mute"}`}>
            {overdue ? "Overdue · " : "Due "}
            {fmtDay(t.due)}
          </small>
        )}
      </div>
      <IconButton label="Edit" onClick={onEdit}><EditIcon /></IconButton>
      <IconButton label="Delete" onClick={onDelete}><DeleteIcon /></IconButton>
    </li>
  );
}

/** One fixed payment (EMI, rent…) as it applies to month `ym`. */
export function FixedRow({ f, ym, cur, onTogglePaid, onEdit, onDelete }: {
  f: Fixed; ym: string; cur: string; onTogglePaid?: () => void; onEdit?: () => void; onDelete?: () => void;
}) {
  const paid = f.paid.includes(ym);
  const end = fixedEnd(f);
  const left = remainingInstalments(f, ym);
  const details = [
    f.kind,
    f.dueDay ? `due ${ordinal(f.dueDay)}` : null,
    f.months ? `${Math.min(instalmentNo(f, ym), f.months)} of ${f.months}` : "ongoing",
    f.lender || null,
  ].filter(Boolean).join(" · ");
  return (
    <li className="flex items-center gap-2 border-b border-line py-2.5 last:border-0">
      {onTogglePaid && (
        <span className="flex min-h-11 min-w-9 items-center justify-center">
          <button
            type="button"
            onClick={onTogglePaid}
            aria-label={paid ? "Mark not paid" : "Mark paid"}
            title={paid ? "Paid" : "Mark as paid"}
            data-on={paid}
            className={`tick size-7 shrink-0 cursor-pointer rounded-full border-2 border-ink text-sm leading-none text-bg ${paid ? "bg-ink" : ""}`}
          >
            {paid ? "✓" : ""}
          </button>
        </span>
      )}
      <div className="flex-1">
        <span className={paid ? "text-mute" : "font-semibold"}>{f.name}</span>
        {paid && <span className="ml-1.5 text-xs font-semibold text-mute">Paid</span>}
        <small className="block text-sm text-mute">{details}</small>
        {f.months && left !== null && end && (
          <small className="block text-[13px] text-[#777]">
            {left > 0 ? `${left} left · ${money(cur, left * f.amt)} to go · ends ${new Date(end + "-01T00:00").toLocaleDateString("en-IN", { month: "short", year: "numeric" })}` : "All paid off"}
          </small>
        )}
      </div>
      <span className="whitespace-nowrap text-right font-semibold tabular-nums">{money(cur, f.amt)}</span>
      {onEdit && <IconButton label="Edit" onClick={onEdit}><EditIcon /></IconButton>}
      {onDelete && <IconButton label="Delete" onClick={onDelete}><DeleteIcon /></IconButton>}
    </li>
  );
}

export const togglePaid = (f: Fixed, ym = thisMonth()) =>
  f.paid.includes(ym) ? f.paid.filter((p) => p !== ym) : [...f.paid, ym];
