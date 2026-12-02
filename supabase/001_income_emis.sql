-- Migration for the EXISTING database (run once).
-- Allows the new data types: income ('incomes') and EMIs/bills ('fixed').
-- Your existing expenses, events, todos and settings are not touched.
-- Run in Supabase: SQL Editor -> New query -> paste -> Run

alter table public.tracker_docs
  drop constraint if exists tracker_docs_key_check;

alter table public.tracker_docs
  add constraint tracker_docs_key_check
  check (key in ('expenses','incomes','fixed','events','todos','prefs'));
