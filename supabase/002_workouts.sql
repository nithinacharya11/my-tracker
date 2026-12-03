-- Migration for the EXISTING database (run once).
-- Allows the new data type: workouts / physical activity ('workouts').
-- Your existing data is not touched.
-- Run in Supabase: SQL Editor -> New query -> paste -> Run

alter table public.tracker_docs
  drop constraint if exists tracker_docs_key_check;

alter table public.tracker_docs
  add constraint tracker_docs_key_check
  check (key in ('expenses','incomes','fixed','events','todos','workouts','prefs'));
