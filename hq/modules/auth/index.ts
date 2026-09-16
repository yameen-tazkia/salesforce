import "server-only";
import type { User, UserSettings } from "@/modules/core/types";
import { getStore, isSupabaseConfigured, supabaseServerClient } from "@/modules/data";
import { nowIso } from "@/lib/utils";

export const LOCAL_USER_ID = "local-user";

export interface CurrentUser {
  id: string;
  name: string;
  email: string | null;
  mode: "local" | "supabase";
}

/**
 * Resolves the current user. In local mode there is exactly one user. In
 * Supabase mode the user comes from Supabase Auth; middleware guarantees a
 * session exists for app routes.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!isSupabaseConfigured()) {
    return {
      id: LOCAL_USER_ID,
      name: process.env.HQ_LOCAL_USER_NAME ?? "Yameen",
      email: null,
      mode: "local",
    };
  }
  const supabase = supabaseServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const meta = (data.user.user_metadata ?? {}) as { full_name?: string; name?: string };
  return {
    id: data.user.id,
    name: meta.full_name ?? meta.name ?? data.user.email?.split("@")[0] ?? "You",
    email: data.user.email ?? null,
    mode: "supabase",
  };
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");
  return user;
}

/** Ensures user + settings rows exist and returns settings. */
export async function ensureUserRecords(user: CurrentUser): Promise<UserSettings> {
  const store = getStore();
  const existing = await store.get("users", { id: user.id });
  if (!existing) {
    const row: User = { id: user.id, email: user.email, name: user.name, createdAt: nowIso() };
    await store.upsert("users", row);
  }
  let settings = await store.get("user_settings", { userId: user.id });
  if (!settings) {
    settings = {
      userId: user.id,
      displayName: user.name,
      dailyStudyMinutes: 30,
      preferredSessionMinutes: 30,
      theme: "system",
      updatedAt: nowIso(),
    };
    await store.upsert("user_settings", settings);
  }
  return settings;
}
