"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";

export function Footer() {
  return (
    <footer className="px-4 pb-24 pt-6 text-center text-[13px] text-[#777]">
      Made by{" "}
      <Link href="/about" className="text-[#bbb] underline underline-offset-4 hover:text-ink">
        Nithin
      </Link>{" "}
      ·{" "}
      <Link href="/privacy" className="text-[#bbb] underline underline-offset-4 hover:text-ink">
        Privacy
      </Link>
    </footer>
  );
}

export function Toast() {
  const { toast, dismissToast } = useStore();
  return (
    <div
      role="status"
      className={`fixed bottom-5 left-1/2 z-50 flex max-w-[calc(100%-32px)] -translate-x-1/2 items-center gap-3 rounded-2xl bg-ink py-1.5 pl-5 pr-1.5 text-bg shadow-lg transition-all ${
        toast ? "visible translate-y-0 opacity-100" : "invisible translate-y-24 opacity-0"
      }`}
    >
      <span>{toast?.msg}</span>
      {toast?.undo && (
        <button
          className="btn bg-bg text-ink hover:bg-[#222]"
          onClick={() => {
            toast.undo?.();
            dismissToast();
          }}
        >
          Undo
        </button>
      )}
    </div>
  );
}

export function Stat({ label, value, sub, invert, small }: { label: string; value: ReactNode; sub?: ReactNode; invert?: boolean; small?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 sm:p-5 ${invert ? "bg-ink text-bg" : "bg-panel"}`}>
      <div className={`text-sm ${invert ? "text-[#555]" : "text-mute"}`}>{label}</div>
      <div className={`num mt-0.5 truncate leading-tight ${small ? "text-base sm:text-xl" : "text-[22px] sm:text-[32px]"}`}>{value}</div>
      {sub && <div className={`mt-1 text-[13px] sm:text-sm ${invert ? "text-[#555]" : "text-mute"}`}>{sub}</div>}
    </div>
  );
}

export function Meter({ pct, over }: { pct: number; over?: boolean }) {
  return (
    <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-line">
      <i
        className="block h-full rounded-full"
        style={{
          width: `${Math.max(0, Math.min(100, pct))}%`,
          background: over ? "repeating-linear-gradient(45deg,#fff 0 6px,#777 6px 12px)" : "#fff",
        }}
      />
    </div>
  );
}

export function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="icon-btn" aria-label={label} title={label} onClick={onClick}>
      {children}
    </button>
  );
}

export const EditIcon = () => <span aria-hidden>✎</span>;
export const DeleteIcon = () => <span aria-hidden className="text-lg leading-none">×</span>;

/** `grid` lays fields out 4-per-row on desktop (for forms with many fields). */
export function FormCard({ onSubmit, children, grid }: { onSubmit: () => void; children: ReactNode; grid?: boolean }) {
  return (
    <form
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className={`mb-5 grid grid-cols-2 gap-2.5 rounded-2xl bg-panel p-3.5 sm:p-4 ${grid ? "md:grid-cols-4 md:items-end" : "md:flex md:flex-wrap md:items-end"}`}
    >
      {children}
    </form>
  );
}

/** Form buttons: primary submit + Cancel while editing. */
export function FormActions({ editing, label, onCancel }: { editing: boolean; label: string; onCancel: () => void }) {
  return (
    <div className="col-span-2 flex gap-2 md:col-span-1">
      <button type="submit" className="btn btn-primary flex-1 md:flex-none">
        {editing ? "Save changes" : label}
      </button>
      {editing && (
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
      )}
    </div>
  );
}
