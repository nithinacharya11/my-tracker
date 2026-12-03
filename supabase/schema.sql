-- Full schema for a NEW Supabase project.
-- (If you already ran the original setup, run the numbered migrations instead.)
-- Run in Supabase: SQL Editor -> New query -> paste -> Run

create table if not exists public.tracker_docs (
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  key        text not null,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, key),
  constraint tracker_docs_key_check
    check (key in ('expenses','incomes','fixed','events','todos','workouts','prefs'))
);

-- Each signed-in person can only see and change their own rows
alter table public.tracker_docs enable row level security;

create policy "read own"   on public.tracker_docs for select using (auth.uid() = user_id);
create policy "insert own" on public.tracker_docs for insert with check (auth.uid() = user_id);
create policy "update own" on public.tracker_docs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own" on public.tracker_docs for delete using (auth.uid() = user_id);
