import fs from "node:fs";
import path from "node:path";
import {
  type Collections,
  type CollectionName,
  type DataStore,
  type Filter,
  type ListOptions,
  applyListOptions,
  keyOf,
  matchesFilter,
} from "./store";

/**
 * Local JSON-file store.
 *
 * Used when Supabase is not configured. Content collections are loaded from
 * the seed on every boot (so content updates ship with the code); user
 * collections are persisted to `hq/.data/hq-local.json` so progress survives
 * restarts. State is cached on `globalThis` to survive Next.js HMR.
 *
 * Writes are serialised and debounced. This is a single-user development
 * backend, not a concurrent database — Supabase is the production path.
 */

type Tables = { [K in CollectionName]: Collections[K][] };

interface LocalState {
  tables: Tables;
  dirty: boolean;
  flushTimer: NodeJS.Timeout | null;
}

declare global {
  // eslint-disable-next-line no-var
  var __hqLocalState: LocalState | undefined;
}

const PERSISTED: CollectionName[] = [
  "users",
  "user_settings",
  "user_certifications",
  "practice_attempts",
  "practice_answers",
  "flashcard_states",
  "flashcard_reviews",
  "study_sessions",
  "study_recommendations",
  "study_logs",
  "user_topic_mastery",
  "user_domain_mastery",
  "readiness_snapshots",
  "notes",
  "saved_items",
  "resource_progress",
];

function emptyTables(): Tables {
  return {
    certifications: [],
    exam_versions: [],
    exam_domains: [],
    exam_objectives: [],
    topics: [],
    resources: [],
    knowledge_items: [],
    release_updates: [],
    source_sync_runs: [],
    practice_questions: [],
    flashcards: [],
    users: [],
    user_settings: [],
    user_certifications: [],
    practice_attempts: [],
    practice_answers: [],
    flashcard_states: [],
    flashcard_reviews: [],
    study_sessions: [],
    study_recommendations: [],
    study_logs: [],
    user_topic_mastery: [],
    user_domain_mastery: [],
    readiness_snapshots: [],
    notes: [],
    saved_items: [],
    resource_progress: [],
  };
}

export function localDataPath(): string {
  return process.env.HQ_LOCAL_DATA_PATH ?? path.join(process.cwd(), ".data", "hq-local.json");
}

function loadPersisted(tables: Tables) {
  const file = localDataPath();
  try {
    if (!fs.existsSync(file)) return;
    const raw = JSON.parse(fs.readFileSync(file, "utf8")) as Partial<Tables>;
    for (const name of PERSISTED) {
      const rows = raw[name];
      if (Array.isArray(rows)) (tables[name] as unknown[]) = rows;
    }
  } catch (err) {
    console.warn(`[hq] Could not read local data file ${file}:`, err);
  }
}

function flush(state: LocalState) {
  if (!state.dirty) return;
  const file = localDataPath();
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const out: Partial<Tables> = {};
    for (const name of PERSISTED) (out[name] as unknown[]) = state.tables[name];
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(out));
    fs.renameSync(tmp, file);
    state.dirty = false;
  } catch (err) {
    console.error(`[hq] Failed to persist local data to ${file}:`, err);
  }
}

function scheduleFlush(state: LocalState) {
  state.dirty = true;
  if (state.flushTimer) return;
  state.flushTimer = setTimeout(() => {
    state.flushTimer = null;
    flush(state);
  }, 150);
}

export interface LocalStoreOptions {
  /** Seed content, applied on creation. */
  seed?: Partial<Tables>;
  /** In-memory only (tests). */
  ephemeral?: boolean;
}

export class LocalStore implements DataStore {
  readonly kind = "local" as const;
  private state: LocalState;
  private ephemeral: boolean;

  constructor(options: LocalStoreOptions = {}) {
    this.ephemeral = options.ephemeral ?? false;
    const existing = !this.ephemeral ? globalThis.__hqLocalState : undefined;
    if (existing) {
      this.state = existing;
    } else {
      const tables = emptyTables();
      if (!this.ephemeral) loadPersisted(tables);
      this.state = { tables, dirty: false, flushTimer: null };
      if (!this.ephemeral) globalThis.__hqLocalState = this.state;
    }
    if (options.seed) {
      for (const [name, rows] of Object.entries(options.seed)) {
        if (rows) (this.state.tables[name as CollectionName] as unknown[]) = structuredClone(rows);
      }
    }
  }

  private touch() {
    if (!this.ephemeral) scheduleFlush(this.state);
  }

  async list<K extends CollectionName>(
    collection: K,
    filter?: Filter<Collections[K]>,
    options?: ListOptions<Collections[K]>,
  ): Promise<Collections[K][]> {
    const rows = this.state.tables[collection].filter((r) => matchesFilter(r, filter));
    return applyListOptions(rows, options).map((r) => structuredClone(r));
  }

  async get<K extends CollectionName>(collection: K, key: Filter<Collections[K]>): Promise<Collections[K] | null> {
    const row = this.state.tables[collection].find((r) => matchesFilter(r, key));
    return row ? structuredClone(row) : null;
  }

  async insert<K extends CollectionName>(collection: K, row: Collections[K]): Promise<Collections[K]> {
    const key = keyOf(collection, row);
    const exists = this.state.tables[collection].some((r) => matchesFilter(r, key));
    if (exists) throw new Error(`Duplicate key in ${collection}: ${JSON.stringify(key)}`);
    this.state.tables[collection].push(structuredClone(row));
    this.touch();
    return structuredClone(row);
  }

  async upsert<K extends CollectionName>(collection: K, row: Collections[K]): Promise<Collections[K]> {
    const key = keyOf(collection, row);
    const idx = this.state.tables[collection].findIndex((r) => matchesFilter(r, key));
    if (idx >= 0) this.state.tables[collection][idx] = structuredClone(row);
    else this.state.tables[collection].push(structuredClone(row));
    this.touch();
    return structuredClone(row);
  }

  async update<K extends CollectionName>(
    collection: K,
    key: Filter<Collections[K]>,
    patch: Partial<Collections[K]>,
  ): Promise<Collections[K] | null> {
    const idx = this.state.tables[collection].findIndex((r) => matchesFilter(r, key));
    if (idx < 0) return null;
    const next = { ...this.state.tables[collection][idx], ...structuredClone(patch) };
    this.state.tables[collection][idx] = next;
    this.touch();
    return structuredClone(next);
  }

  async remove<K extends CollectionName>(collection: K, key: Filter<Collections[K]>): Promise<void> {
    const before = this.state.tables[collection].length;
    (this.state.tables[collection] as unknown[]) = this.state.tables[collection].filter((r) => !matchesFilter(r, key));
    if (this.state.tables[collection].length !== before) this.touch();
  }

  async replaceAll<K extends CollectionName>(collection: K, rows: Collections[K][]): Promise<void> {
    (this.state.tables[collection] as unknown[]) = structuredClone(rows);
    this.touch();
  }

  /** Test helper: force a synchronous write. */
  flushNow() {
    if (this.state.flushTimer) {
      clearTimeout(this.state.flushTimer);
      this.state.flushTimer = null;
    }
    if (!this.ephemeral) flush(this.state);
  }
}
