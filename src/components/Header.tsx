"use client";

export const VIEWS = [
  { id: "today", label: "Today" },
  { id: "money", label: "Money" },
  { id: "schedule", label: "Schedule" },
  { id: "todo", label: "To-do" },
  { id: "fitness", label: "Fitness" },
] as const;
export type View = (typeof VIEWS)[number]["id"];

export function Header() {
  return (
    <header className="px-[max(5vw,14px)] pb-2.5 pt-4 sm:pb-3 sm:pt-7">
      <h1 className="mx-auto max-w-[1240px] font-display text-2xl font-extrabold leading-none sm:text-4xl">My tracker</h1>
    </header>
  );
}

export function Tabs({ view }: { view: View }) {
  return (
    <nav className="sticky top-0 z-10 border-b border-line bg-bg">
      <div className="mx-auto grid max-w-[calc(1240px+10vw)] grid-cols-5 gap-0.5 px-2 py-1.5 sm:flex sm:px-[max(5vw,14px)]">
        {VIEWS.map((v) => (
          <a
            key={v.id}
            href={`#${v.id}`}
            aria-current={view === v.id ? "page" : undefined}
            className={`tab flex min-h-10 items-center justify-center rounded-full px-1 text-[13px] font-semibold sm:min-h-11 sm:px-5 sm:text-base ${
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
