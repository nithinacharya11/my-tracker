import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
export const isConfigured = Boolean(url && key);

let client: SupabaseClient | null = null;

/** Browser-side Supabase client (singleton). Returns null when env vars are missing. */
export function getSupabase() {
  if (!isConfigured) return null;
  if (!client) client = createClient(url!, key!);
  return client;
}
