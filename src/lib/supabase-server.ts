import { createClient, SupabaseClient } from "@supabase/supabase-js";

/** Server-only Supabase client for API routes.
 *  Uses SUPABASE_SERVICE_ROLE_KEY when set (recommended: then Row Level Security can block
 *  all public access to the bookings table). Falls back to the anon key so nothing breaks
 *  before the new environment variable is added in Vercel. */
let client: SupabaseClient | null = null;
export function db(): SupabaseClient {
  if (!client) {
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false } });
  }
  return client;
}
