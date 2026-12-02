"use client";

import { useStore } from "@/lib/store";

export const VIEWS = [
  { id: "today", label: "Today" },
  { id: "money", label: "Money" },
  { id: "schedule", label: "Schedule" },
  { id: "todo", label: "To-do" },
] as const;
export type View = (typeof VIEWS)[number]["id"];

export function Header({ showUser = true }: { showUser?: boolean }) {
  const { status, user, signOut } = useStore();
  const date = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return (
    <header className="px-[max(5vw,14px)] pb-2 pt-5 sm:pt-8">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[30px] font-extrabold leading-none sm:text-5xl">My tracker</h1>
          <p className="mt-1.5 text-sm text-mute sm:text-base" suppressHydrationWarning>{date}</p>
        </div>
        {showUser && user && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-mute">
            <span className="flex items-center gap-2">
              <i className={`size-2.5 rounded-full ${status.warn ? "border-2 border-ink" : "bg-ink"}`} />
              {status.text}
            </span>
            {user.id !== "local" && (
              <>
                <span className="truncate">{user.email}</span>
                <button className="rounded-lg border border-line px-2.5 py-1 hover:text-ink" onClick={signOut}>
                  Sign out
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

export function Tabs({ view }: { view: View }) {
  return (
    <nav className="sticky top-0 z-10 border-b border-line bg-bg">
      <div className="mx-auto grid max-w-[calc(1240px+10vw)] grid-cols-4 gap-1 px-2.5 py-2 sm:flex sm:px-[max(5vw,14px)]">
        {VIEWS.map((v) => (
          <a
            key={v.id}
            href={`#${v.id}`}
            aria-current={view === v.id ? "page" : undefined}
            className={`tab flex min-h-11 items-center justify-center rounded-full px-1 text-sm font-semibold sm:px-5 sm:text-base ${
              view === v.id ? "bg-ink text-bg" : "text-mute hover:text-ink"
            }`}
          >
            {v.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
