/** Dates are local "YYYY-MM-DD" strings, months are "YYYY-MM", times are "HH:MM". */

export type Expense = {
  id: string;
  amt: number;
  cat: string;
  note: string;
  date: string;
  at?: number;
};

export type Income = {
  id: string;
  amt: number;
  source: string;
  note: string;
  /** Date received. For recurring income, its month is the first month it counts. */
  date: string;
  /** true = counts every month from `date` (e.g. salary) */
  recurring: boolean;
  /** Last month a recurring income counts (inclusive). Empty = ongoing. */
  endMonth?: string;
  at?: number;
};

export type FixedKind = "EMI" | "Rent" | "Subscription" | "Insurance" | "Bill" | "Other";

/** A payment that repeats every month: EMIs, rent, subscriptions, insurance… */
export type Fixed = {
  id: string;
  name: string;
  amt: number;
  kind: FixedKind;
  /** Day of month it is due (1–31), optional */
  dueDay?: number;
  /** First month it applies */
  startMonth: string;
  /** Total number of monthly payments (EMI tenure). Empty = ongoing. */
  months?: number;
  lender?: string;
  /** Months marked as paid ("YYYY-MM") */
  paid: string[];
  at?: number;
};

export type CalEvent = {
  id: string;
  title: string;
  date: string;
  time?: string;
  end?: string;
  note?: string;
  at?: number;
};

export type Priority = "h" | "n" | "l";

export type Todo = {
  id: string;
  text: string;
  due?: string;
  pri: Priority;
  done: boolean;
  at?: number;
};

export type Prefs = {
  cur: string;
  /** Monthly spending budget (day-to-day expenses only). 0 = none */
  budget: number;
};

export type Data = {
  exp: Expense[];
  inc: Income[];
  fixed: Fixed[];
  ev: CalEvent[];
  todo: Todo[];
  prefs: Prefs;
};

export type ListKey = Exclude<keyof Data, "prefs">;
export type DataKey = keyof Data;

/** Row keys in the Supabase `tracker_docs` table, one row per user per key. */
export const DOC_KEYS: Record<DataKey, string> = {
  exp: "expenses",
  inc: "incomes",
  fixed: "fixed",
  ev: "events",
  todo: "todos",
  prefs: "prefs",
};

export const EMPTY: Data = {
  exp: [],
  inc: [],
  fixed: [],
  ev: [],
  todo: [],
  prefs: { cur: "₹", budget: 0 },
};

export const EXPENSE_CATS: { name: string; shade: string }[] = [
  { name: "Food", shade: "#ffffff" },
  { name: "Groceries", shade: "#e6e6e6" },
  { name: "Transport", shade: "#cccccc" },
  { name: "Bills", shade: "#b3b3b3" },
  { name: "Rent", shade: "#999999" },
  { name: "Shopping", shade: "#808080" },
  { name: "Health", shade: "#6e6e6e" },
  { name: "Fun", shade: "#5c5c5c" },
  { name: "Other", shade: "#4d4d4d" },
];

export const INCOME_SOURCES = ["Salary", "Freelance", "Business", "Interest", "Rental", "Gift", "Other"];

export const FIXED_KINDS: FixedKind[] = ["EMI", "Rent", "Subscription", "Insurance", "Bill", "Other"];

export const CURRENCIES = ["₹", "$", "€", "£"];
