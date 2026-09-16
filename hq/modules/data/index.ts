import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { CONTENT_SEED } from "@/data/seed";
import { LocalStore } from "./local-store";
import { SupabaseStore } from "./supabase-store";
import type { DataStore } from "./store";

export type { DataStore } from "./store";

/** True when Supabase is configured; the app then requires sign-in. */
export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

/** Supabase client bound to the current request's auth cookies (RLS applies). */
export function supabaseServerClient(): SupabaseClient {
  const cookieStore = cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component; middleware refreshes sessions instead.
        }
      },
    },
  });
}

/** Service-role client for seeding and admin scripts. Never used in request handling. */
export function supabaseServiceClient(): SupabaseClient {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is required for the service client.");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false } });
}

/**
 * Store factory. Local mode boots with the content seed every time so content
 * changes ship with the code; Supabase mode reads content from the database
 * (loaded by `npm run db:seed`).
 */
export function getStore(): DataStore {
  if (isSupabaseConfigured()) return new SupabaseStore(supabaseServerClient());
  return new LocalStore({ seed: CONTENT_SEED });
}
