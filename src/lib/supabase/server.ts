import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export const OWNER_USER_ID = "00000000-0000-0000-0000-000000000001";

export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const secret = process.env.LUMINA_OWNER_SECRET;

  if (!url || !key) {
    throw new Error("Missing Supabase URL or publishable key in .env.local.");
  }
  if (!secret) {
    throw new Error("Missing LUMINA_OWNER_SECRET in .env.local.");
  }

  return createSupabaseClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        "x-lumina-secret": secret,
      },
    },
  });
}
