# My Tracker

A private personal tracker for **money** (expenses, income, EMIs and bills), **schedule** and **to-dos**.
Black-and-white UI, Google sign-in, data in Supabase, hosted on Netlify.

**Stack:** Next.js (App Router) · React · TypeScript · Tailwind CSS v4 · Supabase (Postgres + Auth) · Google Identity Services

---

## Features

- **Today:** money left this month, spending today, next event, open tasks, EMIs and bills still due, today's schedule, overdue tasks
- **Money**
  - **Overview:** income, EMIs & bills, spending and what's left over, savings %, income split bar, spending by category, budget
  - **Expenses:** day-to-day spending by category, grouped by day
  - **Income:** recurring monthly income (salary) plus one-off income (bonus, freelance)
  - **EMIs & bills:** EMIs with tenure (instalment *x of y*, months left, amount still owed, end date), plus rent, subscriptions and insurance. Mark each one paid per month.
  - Month switcher to look back or ahead
- **Schedule:** events with times, a 7-day strip, past and upcoming
- **To-do:** due dates, priority, open/done filters
- Undo after deleting, works on phone and desktop, About and Privacy pages

---

## First-time setup

### 1. Update the database (once)

The live database was created for the earlier single-page version. To allow the new **income** and **EMI** data:

Supabase → **SQL Editor** → **New query** → paste the contents of `supabase/001_income_emis.sql` → **Run**.

(For a brand-new Supabase project, run `supabase/schema.sql` instead.)

### 2. Push to GitHub

This folder is already a git repository with a first commit on `main`.

Create an **empty** repository on GitHub (for example `my-tracker`, with no README or .gitignore). Then, inside this folder:

```bash
git remote add origin https://github.com/<your-username>/my-tracker.git
git push -u origin main
```

(If the `.git` folder went missing when unzipping, run `git init && git add . && git commit -m "My Tracker" && git branch -M main` first.)

### 3. Connect Netlify

Netlify → your project (**personaltrackerforme**) → **Project configuration → Build & deploy → Link repository** → GitHub → pick `my-tracker`.

Netlify detects Next.js automatically. The settings are also in `netlify.toml`:

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Publish directory | `.next` |
| Node version | 22 |

From now on, every `git push` to `main` deploys automatically.

> Your site address stays the same, so the Google and Supabase settings you already made keep working.

### 4. Environment variables

They are in `.env` and are **public by design**:

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon (public) key. Row Level Security protects the data. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth Client ID |

Never add the Supabase **service_role** key or the Google **client secret** to this project.

If you'd rather not commit them, delete `.env`, add the same three variables in Netlify → **Project configuration → Environment variables**, and keep a `.env.local` copy for local development.

---

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Google sign-in only works on origins listed in Google Cloud → Clients → **Authorized JavaScript origins**. To sign in locally, add `http://localhost:3000` there.

If the Supabase variables are missing, the app runs in **device-only mode**: no sign-in, data saved in the browser only. That's handy for UI work.

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript check |

---

## How data is stored

One Postgres table, `tracker_docs`, with **one row per user per data type**:

| key | data |
|---|---|
| `expenses` | `{ items: Expense[] }` |
| `incomes` | `{ items: Income[] }` |
| `fixed` | `{ items: Fixed[] }` (EMIs, rent, subscriptions…) |
| `events` | `{ items: CalEvent[] }` |
| `todos` | `{ items: Todo[] }` |
| `prefs` | `{ cur, budget }` |

Types are in `src/lib/types.ts`. Row Level Security limits every row to its owner (`auth.uid() = user_id`).

## Project structure

```
src/
  app/
    layout.tsx         root layout, fonts, metadata
    globals.css        Tailwind + black/white theme tokens + shared component classes
    page.tsx           the tracker (tabs via URL hash: #today #money #schedule #todo)
    about/page.tsx     About Nithin
    privacy/page.tsx   Privacy policy (linked from Google consent screen)
  components/
    Header.tsx         title, sync status, sign out, tab bar
    SignIn.tsx         Google sign-in (Google Identity Services -> Supabase ID token)
    TodayView.tsx
    MoneyView.tsx      Overview / Expenses / Income / EMIs & bills
    ScheduleView.tsx
    TodoView.tsx
    rows.tsx           list rows shared between views
    ui.tsx             Stat, Meter, Toast, FormCard, Footer…
  lib/
    store.tsx          React context: state, load/save to Supabase, undo toast
    money.ts           income/EMI/summary calculations, currency formatting
    dates.ts           date helpers (local YYYY-MM-DD strings)
    supabase.ts        Supabase client + env config
    types.ts           data types, categories, DB key map
supabase/
  schema.sql           full schema for a new project
  001_income_emis.sql  migration for the existing database
```
