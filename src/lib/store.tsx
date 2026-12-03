"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { getSupabase } from "./supabase";
import { isDate, isMonth, uid } from "./dates";
import { DELETED, pick } from "./vibes";
import { CURRENCIES, DOC_KEYS, WORKOUT_KINDS, EMPTY, type Data, type DataKey, type ListKey, type Prefs } from "./types";

type Item<K extends ListKey> = Data[K][number];
type User = { id: string; email: string };
type Toast = { msg: string; undo?: () => void; sticker?: string } | null;
type Pop = { sticker: string; msg: string; key: number } | null;

type Ctx = {
  data: Data;
  user: User | null;
  authReady: boolean;
  status: { text: string; warn?: boolean };
  add: <K extends ListKey>(k: K, item: Omit<Item<K>, "id" | "at">) => void;
  update: <K extends ListKey>(k: K, id: string, patch: Partial<Item<K>>) => void;
  remove: <K extends ListKey>(k: K, id: string) => void;
  replaceList: <K extends ListKey>(k: K, list: Data[K], toastMsg?: string) => void;
  setPrefs: (p: Partial<Prefs>) => void;
  signOut: () => Promise<void>;
  toast: Toast;
  showToast: (msg: string, undo?: () => void, sticker?: string) => void;
  dismissToast: () => void;
  /** Big full-screen sticker moment */
  pop: Pop;
  celebrate: (sticker: string, msg: string) => void;
};

const StoreCtx = createContext<Ctx | null>(null);

export const useStore = () => {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore must be used inside <StoreProvider>");
  return c;
};

/* ---------- sanitising data that comes from storage ---------- */

const arr = (v: unknown) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []);
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);

function clean(raw: Partial<Record<DataKey, unknown>>): Data {
  const p = (raw.prefs ?? {}) as Record<string, unknown>;
  return {
    exp: arr(raw.exp)
      .filter((e) => isDate(e.date))
      .map((e) => ({ id: str(e.id) || uid(), amt: num(e.amt), cat: str(e.cat) || "Other", note: str(e.note), date: e.date, at: num(e.at) })),
    inc: arr(raw.inc)
      .filter((e) => isDate(e.date))
      .map((e) => ({
        id: str(e.id) || uid(), amt: num(e.amt), source: str(e.source) || "Other", note: str(e.note), date: e.date,
        recurring: Boolean(e.recurring), endMonth: isMonth(e.endMonth) ? e.endMonth : undefined, at: num(e.at),
      })),
    fixed: arr(raw.fixed)
      .filter((f) => isMonth(f.startMonth))
      .map((f) => ({
        id: str(f.id) || uid(), name: str(f.name) || "Payment", amt: num(f.amt),
        kind: (["EMI", "Rent", "Subscription", "Insurance", "Bill", "Other"].includes(f.kind) ? f.kind : "Other"),
        dueDay: f.dueDay ? Math.min(31, Math.max(1, num(f.dueDay))) : undefined,
        startMonth: f.startMonth, months: f.months ? Math.max(1, Math.round(num(f.months))) : undefined,
        lender: str(f.lender), paid: Array.isArray(f.paid) ? f.paid.filter(isMonth) : [], at: num(f.at),
      })),
    ev: arr(raw.ev)
      .filter((e) => isDate(e.date))
      .map((e) => ({ id: str(e.id) || uid(), title: str(e.title), date: e.date, time: str(e.time), end: str(e.end), note: str(e.note), at: num(e.at) })),
    todo: arr(raw.todo)
      .filter((t) => typeof t.text === "string")
      .map((t) => ({ id: str(t.id) || uid(), text: t.text, due: isDate(t.due) ? t.due : "", pri: ["h", "n", "l"].includes(t.pri) ? t.pri : "n", done: Boolean(t.done), at: num(t.at) })),
    fit: arr(raw.fit)
      .filter((w) => isDate(w.date))
      .map((w) => ({
        id: str(w.id) || uid(), date: w.date, kind: WORKOUT_KINDS.includes(w.kind) ? w.kind : "Other",
        mins: Math.max(0, Math.round(num(w.mins))), km: num(w.km) > 0 ? num(w.km) : undefined, note: str(w.note), at: num(w.at),
      })),
    prefs: {
      cur: CURRENCIES.includes(str(p.cur)) ? str(p.cur) : "₹",
      budget: Math.max(0, num(p.budget)),
      fitGoal: Math.min(7, Math.max(0, Math.round(num(p.fitGoal)))),
      vibes: p.vibes !== false,
    },
  };
}

const cacheKey = (id: string) => `my-tracker:${id}`;

/* ---------- provider ---------- */

export function StoreProvider({ children }: { children: ReactNode }) {
  const sb = getSupabase();
  const [data, setData] = useState<Data>(EMPTY);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!sb);
  const [status, setStatus] = useState<{ text: string; warn?: boolean }>({ text: "Loading…" });
  const [toast, setToast] = useState<Toast>(null);
  const [pop, setPop] = useState<Pop>(null);
  const popTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const dataRef = useRef(data);
  const userRef = useRef(user);
  const timers = useRef<Partial<Record<DataKey, ReturnType<typeof setTimeout>>>>({});
  const busy = useRef<Partial<Record<DataKey, 0 | 1 | 2>>>({});
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** id of the user whose data is currently in state (guards the local cache from being overwritten with empty data) */
  const loadedFor = useRef<string | null>(null);

  useEffect(() => {
    dataRef.current = data;
    if (user && loadedFor.current === user.id) {
      try { localStorage.setItem(cacheKey(user.id), JSON.stringify(data)); } catch {}
    }
  }, [data, user]);
  useEffect(() => { userRef.current = user; }, [user]);

  /* auth */
  useEffect(() => {
    // No Supabase env vars (e.g. local dev): run in device-only mode
    if (!sb) { setUser({ id: "local", email: "" }); setStatus({ text: "Saved on this device only", warn: true }); return; }
    const { data: sub } = sb.auth.onAuthStateChange((_ev, session) => {
      const u = session?.user;
      setUser((prev) => {
        const next = u ? { id: u.id, email: u.email ?? "" } : null;
        return prev?.id === next?.id ? prev : next;
      });
      setAuthReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, [sb]);

  /* load the signed-in user's data */
  useEffect(() => {
    loadedFor.current = null;
    if (!user) { setData(EMPTY); return; }
    let cancelled = false;
    let cachedData = EMPTY;
    try {
      const cached = localStorage.getItem(cacheKey(user.id));
      if (cached) cachedData = clean(JSON.parse(cached));
    } catch {}
    setData(cachedData);
    loadedFor.current = user.id;
    if (!sb) return;
    setStatus({ text: "Loading…" });
    (async () => {
      const { data: rows, error } = await sb.from("tracker_docs").select("key,data");
      if (cancelled) return;
      if (error) { setStatus({ text: "Couldn’t load — check your connection", warn: true }); return; }
      const raw: Partial<Record<DataKey, unknown>> = {};
      for (const r of rows ?? []) {
        const k = (Object.keys(DOC_KEYS) as DataKey[]).find((k) => DOC_KEYS[k] === r.key);
        if (!k) continue;
        raw[k] = k === "prefs" ? r.data : (r.data as { items?: unknown })?.items;
      }
      setData(clean(raw));
      setStatus({ text: "Saved" });
    })();
    return () => { cancelled = true; };
  }, [sb, user]);

  /* saving: one debounced upsert per data key, never two in flight for the same key */
  const flush = useCallback(async (k: DataKey) => {
    const u = userRef.current;
    if (!sb || !u) return;
    if (busy.current[k]) { busy.current[k] = 2; return; }
    busy.current[k] = 1;
    setStatus({ text: "Saving…" });
    const d = dataRef.current;
    const { error } = await sb.from("tracker_docs").upsert({
      user_id: u.id,
      key: DOC_KEYS[k],
      data: k === "prefs" ? d.prefs : { items: d[k] },
      updated_at: new Date().toISOString(),
    });
    setStatus(error ? { text: "Couldn’t save — will retry on next change", warn: true } : { text: "Saved" });
    const again = (busy.current[k] as number | undefined) === 2;
    busy.current[k] = 0;
    if (again) flush(k);
  }, [sb]);

  const persist = useCallback((k: DataKey) => {
    clearTimeout(timers.current[k]);
    timers.current[k] = setTimeout(() => flush(k), 500);
  }, [flush]);

  /* toast */
  const dismissToast = useCallback(() => { clearTimeout(toastTimer.current); setToast(null); }, []);
  const showToast = useCallback((msg: string, undo?: () => void, sticker?: string) => {
    clearTimeout(toastTimer.current);
    setToast({ msg, undo, sticker });
    toastTimer.current = setTimeout(() => setToast(null), undo ? 6000 : 2800);
  }, []);
  const celebrate = useCallback((sticker: string, msg: string) => {
    clearTimeout(popTimer.current);
    clearTimeout(toastTimer.current);
    setToast(null);
    setPop({ sticker, msg, key: Date.now() });
    popTimer.current = setTimeout(() => setPop(null), 2200);
  }, []);

  /* mutations */
  const setList = useCallback(<K extends ListKey>(k: K, fn: (l: Data[K]) => Data[K]) => {
    setData((d) => ({ ...d, [k]: fn(d[k]) }));
    persist(k);
  }, [persist]);

  const add: Ctx["add"] = useCallback((k, item) => {
    setList(k, (l) => [...l, { ...item, id: uid(), at: Date.now() }] as typeof l);
  }, [setList]);

  const update: Ctx["update"] = useCallback((k, id, patch) => {
    setList(k, (l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)) as typeof l);
  }, [setList]);

  const replaceList: Ctx["replaceList"] = useCallback((k, list, toastMsg) => {
    const before = dataRef.current[k];
    setList(k, () => list);
    if (toastMsg) showToast(toastMsg, () => setList(k, () => before));
  }, [setList, showToast]);

  const remove: Ctx["remove"] = useCallback((k, id) => {
    const before = dataRef.current[k];
    if (!before.some((x) => x.id === id)) return;
    setList(k, (l) => l.filter((x) => x.id !== id) as typeof l);
    const [sticker, msg] = dataRef.current.prefs.vibes ? pick(DELETED) : [undefined, "Deleted"];
    showToast(msg, () => setList(k, () => before), sticker);
  }, [setList, showToast]);

  const setPrefs = useCallback((p: Partial<Prefs>) => {
    setData((d) => ({ ...d, prefs: { ...d.prefs, ...p } }));
    persist("prefs");
  }, [persist]);

  const signOut = useCallback(async () => {
    const u = userRef.current;
    if (u) { try { localStorage.removeItem(cacheKey(u.id)); } catch {} }
    await sb?.auth.signOut();
  }, [sb]);

  return (
    <StoreCtx.Provider value={{ data, user, authReady, status, add, update, remove, replaceList, setPrefs, signOut, toast, showToast, dismissToast, pop, celebrate }}>
      {children}
    </StoreCtx.Provider>
  );
}
