import type { SupabaseClient } from "@supabase/supabase-js";
import { rowToCamel, rowToSnake, toSnake } from "./case";
import {
  PRIMARY_KEYS,
  type Collections,
  type CollectionName,
  type DataStore,
  type Filter,
  type ListOptions,
  keyOf,
} from "./store";

/**
 * Supabase (Postgres) adapter.
 *
 * Table names equal collection names; columns are snake_case versions of the
 * TypeScript field names; arrays and objects live in jsonb columns. Row-level
 * security on user tables is enforced by Postgres (see supabase/migrations),
 * so this adapter runs with the signed-in user's session client and never
 * needs to filter by user itself — although repositories still pass
 * `userId` for clarity and for the local store.
 */
export class SupabaseStore implements DataStore {
  readonly kind = "supabase" as const;

  constructor(private readonly client: SupabaseClient) {}

  private snakeFilter<T extends object>(filter?: Filter<T>): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    if (!filter) return out;
    for (const [k, v] of Object.entries(filter)) if (v !== undefined) out[toSnake(k)] = v;
    return out;
  }

  async list<K extends CollectionName>(
    collection: K,
    filter?: Filter<Collections[K]>,
    options?: ListOptions<Collections[K]>,
  ): Promise<Collections[K][]> {
    let q = this.client.from(collection).select("*").match(this.snakeFilter(filter));
    if (options?.orderBy) q = q.order(toSnake(options.orderBy), { ascending: options.direction !== "desc", nullsFirst: false });
    if (options?.limit !== undefined) q = q.limit(options.limit);
    const { data, error } = await q;
    if (error) throw new Error(`[supabase] list ${collection}: ${error.message}`);
    return (data ?? []).map((r) => rowToCamel<Collections[K]>(r as Record<string, unknown>));
  }

  async get<K extends CollectionName>(collection: K, key: Filter<Collections[K]>): Promise<Collections[K] | null> {
    const { data, error } = await this.client.from(collection).select("*").match(this.snakeFilter(key)).limit(1).maybeSingle();
    if (error) throw new Error(`[supabase] get ${collection}: ${error.message}`);
    return data ? rowToCamel<Collections[K]>(data as Record<string, unknown>) : null;
  }

  async insert<K extends CollectionName>(collection: K, row: Collections[K]): Promise<Collections[K]> {
    const { data, error } = await this.client.from(collection).insert(rowToSnake(row)).select("*").single();
    if (error) throw new Error(`[supabase] insert ${collection}: ${error.message}`);
    return rowToCamel<Collections[K]>(data as Record<string, unknown>);
  }

  async upsert<K extends CollectionName>(collection: K, row: Collections[K]): Promise<Collections[K]> {
    const onConflict = PRIMARY_KEYS[collection].map(toSnake).join(",");
    const { data, error } = await this.client.from(collection).upsert(rowToSnake(row), { onConflict }).select("*").single();
    if (error) throw new Error(`[supabase] upsert ${collection}: ${error.message}`);
    return rowToCamel<Collections[K]>(data as Record<string, unknown>);
  }

  async update<K extends CollectionName>(
    collection: K,
    key: Filter<Collections[K]>,
    patch: Partial<Collections[K]>,
  ): Promise<Collections[K] | null> {
    const { data, error } = await this.client
      .from(collection)
      .update(rowToSnake(patch))
      .match(this.snakeFilter(key))
      .select("*")
      .maybeSingle();
    if (error) throw new Error(`[supabase] update ${collection}: ${error.message}`);
    return data ? rowToCamel<Collections[K]>(data as Record<string, unknown>) : null;
  }

  async remove<K extends CollectionName>(collection: K, key: Filter<Collections[K]>): Promise<void> {
    const { error } = await this.client.from(collection).delete().match(this.snakeFilter(key));
    if (error) throw new Error(`[supabase] remove ${collection}: ${error.message}`);
  }

  async replaceAll<K extends CollectionName>(collection: K, rows: Collections[K][]): Promise<void> {
    // Content seeding: upsert in chunks (service role bypasses RLS).
    const onConflict = PRIMARY_KEYS[collection].map(toSnake).join(",");
    const chunk = 200;
    for (let i = 0; i < rows.length; i += chunk) {
      const batch = rows.slice(i, i + chunk).map((r) => rowToSnake(r));
      const { error } = await this.client.from(collection).upsert(batch, { onConflict });
      if (error) throw new Error(`[supabase] seed ${collection}: ${error.message}`);
    }
    // Remove rows no longer in the seed so retired content disappears.
    const keys = new Set(rows.map((r) => JSON.stringify(keyOf(collection, r))));
    const existing = await this.list(collection);
    for (const row of existing) {
      if (!keys.has(JSON.stringify(keyOf(collection, row)))) await this.remove(collection, keyOf(collection, row));
    }
  }
}
