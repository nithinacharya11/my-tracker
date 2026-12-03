"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";

export function Footer() {
  const { user, status, signOut, data, setPrefs } = useStore();
  return (
    <footer className="px-4 pb-24 pt-6 text-center text-[13px] text-[#777]">
      {user && (
        <div className="mb-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span className="flex items-center gap-1.5">
            <i className={`size-2 rounded-full ${status.warn ? "border-2 border-ink" : "bg-ink"}`} />
            {status.text}
          </span>
          <button
            className="min-h-9 rounded-lg border border-line px-2.5 text-[#bbb] hover:text-ink"
            aria-pressed={data.prefs.vibes}
            onClick={() => setPrefs({ vibes: !data.prefs.vibes })}
            title="Stickers and fun messages"
          >
            {data.prefs.vibes ? <>Vibes on <span className="grayscale">✨</span></> : "Vibes off"}
          </button>
          {user.id !== "local" && (
            <>
              <span className="truncate">{user.email}</span>
              <button className="min-h-9 rounded-lg border border-line px-2.5 text-[#bbb] hover:text-ink" onClick={signOut}>
                Sign out
              </button>
            </>
          )}
        </div>
      )}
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
      className={`fixed bottom-5 left-1/2 z-50 flex min-h-12 max-w-[calc(100%-32px)] -translate-x-1/2 items-center gap-3 rounded-2xl border-2 border-bg bg-ink py-1.5 pl-5 pr-1.5 text-bg shadow-[4px_4px_0_#555] transition-all ${
        toast ? "visible translate-y-0 opacity-100" : "invisible translate-y-24 opacity-0"
      }`}
    >
      {toast?.sticker && <span key={toast.msg} aria-hidden className="toast-sticker -ml-1 text-2xl leading-none grayscale">{toast.sticker}</span>}
      <span className="font-semibold">{toast?.msg}</span>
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
    <div className={`stat rounded-2xl p-3.5 sm:p-5 ${invert ? "bg-ink text-bg" : "bg-panel"}`}>
      <div className={`text-[13px] sm:text-sm ${invert ? "text-[#555]" : "text-mute"}`}>{label}</div>
      <div className={`num mt-0.5 truncate leading-tight ${small ? "text-[15px] sm:text-xl" : "text-[19px] sm:text-[32px]"}`}>{value}</div>
      {sub && <div className={`mt-0.5 text-[12px] sm:mt-1 sm:text-sm ${invert ? "text-[#555]" : "text-mute"}`}>{sub}</div>}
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
      className={`mb-4 grid grid-cols-2 gap-2 rounded-2xl bg-panel p-3 sm:mb-5 sm:gap-2.5 sm:p-4 ${grid ? "md:grid-cols-4 md:items-end" : "md:flex md:flex-wrap md:items-end"}`}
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

/** Empty state with a floating sticker. */
export function Empty({ sticker, children }: { sticker: string; children: ReactNode }) {
  return (
    <p className="empty flex items-start gap-2.5">
      <span aria-hidden className="float text-xl leading-none grayscale">{sticker}</span>
      <span>{children}</span>
    </p>
  );
}
