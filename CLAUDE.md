# CLAUDE.md

Notes for Claude Code working in this repo.

## What this is

**My Tracker**: a personal tracker for money (expenses, income, EMIs and bills), schedule, to-dos and workouts.
Owner: Nithin P. Live at https://personaltrackerforme.netlify.app (Netlify deploys every push to `main`).
Open to public sign-ups: every user gets their own private data.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript (strict)
- Tailwind CSS v4 (CSS-first config in `src/app/globals.css` via `@theme`; there is no tailwind.config file)
- Supabase: Postgres + Auth. Browser-only client, no server code and no API routes.
- Google sign-in via Google Identity Services, then `supabase.auth.signInWithIdToken` with a hashed nonce (`src/components/SignIn.tsx`). This keeps Google's popup on our own domain rather than `*.supabase.co`. Don't switch to `signInWithOAuth` as the main flow; it's only a fallback.

## Commands

- `npm run dev`: local dev at http://localhost:3000
- `npm run build`: must pass before committing
- `npm run typecheck`

With the Supabase env vars unset, the app runs in **device-only mode** (no auth, localStorage only). Use this for UI work:
`NEXT_PUBLIC_SUPABASE_URL= NEXT_PUBLIC_SUPABASE_ANON_KEY= npm run dev`

## Architecture

- All tracker UI is client-side (`"use client"`). `src/app/page.tsx` wraps everything in `StoreProvider`.
- Tabs are routed by URL hash (`#today`, `#money`, `#schedule`, `#todo`, `#fitness`). Money has sub-tabs held in component state.
- **State and persistence: `src/lib/store.tsx`**
  - `useStore()` gives `data`, `add`, `update`, `remove` (with undo toast), `replaceList`, `setPrefs`, `user`, `status`.
  - Saves are debounced (500 ms) **per data key**, with at most one upsert in flight per key.
  - Data loaded from storage always goes through `clean()`. When you add a field to a type, also add it to `clean()`, or it will be dropped on load.
  - The local cache key is `my-tracker:<userId>`. The `loadedFor` ref stops empty state overwriting the cache before it's read. Keep that guard.
- **Database:** single table `tracker_docs (user_id, key, data jsonb)`, one row per user per key. Keys are mapped in `DOC_KEYS` (`src/lib/types.ts`). A CHECK constraint restricts allowed keys.
  - **Adding a new data type** needs: a type plus an entry in `Data`, `EMPTY` and `DOC_KEYS`; handling in `clean()`; a new SQL migration in `supabase/` that extends `tracker_docs_key_check`. Remind the user to run it in the Supabase SQL Editor before deploying.
  - RLS policies restrict rows to `auth.uid() = user_id`. Never weaken them.
- **Fitness logic** (week summary, streak) lives in `src/lib/fitness.ts`.
- **Money logic** lives in `src/lib/money.ts` (pure functions): `monthSummary`, `incomeCounts`, `fixedActive`, `remainingInstalments`. Keep calculations there, not in components.
  - Recurring income counts from the month of its `date` until `endMonth`.
  - A fixed payment is active from `startMonth` for `months` months (ongoing if empty). `paid` is a list of `YYYY-MM`.
  - "Left over" = income − all active fixed payments (paid or not) − expenses.
- Dates are local strings: `YYYY-MM-DD`, months `YYYY-MM`. Use helpers in `src/lib/dates.ts`. Avoid `toISOString()` for dates (UTC shift in IST).

## Design rules

- **Strictly black and white**: `bg-bg` (#000), `bg-panel` (#111), `bg-panel2`, `border-line`, `text-ink` (#fff), `text-mute`. Greys only, no colours. Emphasis uses white fills, bold or underline. Warnings use stripes or underline, not red.
- **Vibes** (playful Gen Z touches): lines live in `src/lib/vibes.ts`; `useVibes()` and `<StickerPop>` in `src/components/vibes.tsx`. Small wins show a sticker toast, big ones (all tasks done, streak milestones, goal reached) a full sticker pop. Emoji stickers always get `grayscale` to stay black and white. Users can switch it off (`prefs.vibes`, footer button).
- Fonts: Red Hat Display (headings and numbers, `font-display` / `.num`) and Red Hat Text (body).
- Shared classes in `globals.css`: `.card`, `.input`, `.label`, `.btn`, `.btn-primary`, `.btn-ghost`, `.icon-btn`, `.chip`, `.section-title`, `.empty`.
- **Mobile first.** Check every change at 375 px width: forms are 2-column grids on phones (`FormCard`, with `grid` for 4 columns on desktop), tap targets ≥ 36–44 px, no horizontal scroll.
- Currency defaults to ₹, formatted with `en-IN` grouping (₹1,00,000).
- Footer "Made by Nithin" links to `/about`. Keep it on every screen. Leave bottom padding so Netlify's free-plan badge doesn't cover it.

## Config and secrets

- `.env` holds only **public** values (Supabase URL, anon key, Google Client ID) and is committed on purpose.
- Never add the Supabase service_role key or the Google client secret anywhere in the repo.
- If the site domain changes, update: Google Cloud → Clients → Authorized JavaScript origins; Supabase → Auth → URL Configuration (Site URL and Redirect URLs).
