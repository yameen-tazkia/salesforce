/**
 * Loads the content seed into Supabase using the service-role key.
 *   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run db:seed
 * Idempotent: upserts every row and removes content rows no longer in the seed.
 */
import { createClient } from "@supabase/supabase-js";
import { CONTENT_SEED } from "../data/seed";
import { SupabaseStore } from "../modules/data/supabase-store";
import type { CollectionName } from "../modules/data/store";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  const store = new SupabaseStore(createClient(url, key, { auth: { persistSession: false } }));
  // Parents before children so foreign keys resolve.
  const order: CollectionName[] = [
    "certifications",
    "exam_versions",
    "exam_domains",
    "exam_objectives",
    "topics",
    "resources",
    "knowledge_items",
    "release_updates",
    "practice_questions",
    "flashcards",
  ];
  for (const name of order) {
    const rows = CONTENT_SEED[name as keyof typeof CONTENT_SEED] as unknown[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await store.replaceAll(name, rows as any);
    console.log(`seeded ${name}: ${rows.length}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
