"use client";

import { useEffect, useState } from "react";
import { Header, Tabs, VIEWS, type View } from "@/components/Header";
import MoneyView from "@/components/MoneyView";
import ScheduleView from "@/components/ScheduleView";
import SignIn from "@/components/SignIn";
import TodayView from "@/components/TodayView";
import TodoView from "@/components/TodoView";
import FitnessView from "@/components/FitnessView";
import { Footer, Toast } from "@/components/ui";
import { StickerPop } from "@/components/vibes";
import { StoreProvider, useStore } from "@/lib/store";

export default function Page() {
  return (
    <StoreProvider>
      <App />
    </StoreProvider>
  );
}

const readHash = (): View => {
  const h = typeof window === "undefined" ? "" : window.location.hash.slice(1);
  return (VIEWS.find((v) => v.id === h)?.id ?? "today") as View;
};

function App() {
  const { user, authReady } = useStore();
  const [view, setView] = useState<View>("today");
  const [todoEdit, setTodoEdit] = useState<string | null>(null);

  useEffect(() => {
    const on = () => setView(readHash());
    on();
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  if (!authReady) {
    return (
      <>
        <Header />
        <p className="px-[max(5vw,14px)] py-10 text-mute">Loading…</p>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <Header />
        <SignIn />
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <Tabs view={view} />
      <main className="px-3 py-3.5 sm:px-[max(5vw,16px)] sm:py-8">
        <div className="mx-auto max-w-[1240px]">
          {view === "today" && <TodayView onEdit={(_k, id) => { setTodoEdit(id); window.location.hash = "todo"; }} />}
          {view === "money" && <MoneyView />}
          {view === "schedule" && <ScheduleView />}
          {view === "fitness" && <FitnessView />}
          {view === "todo" && <TodoView editId={todoEdit} clearEdit={() => setTodoEdit(null)} />}
        </div>
      </main>
      <Footer />
      <Toast />
      <StickerPop />
    </>
  );
}
