/* eslint-disable */
/**
 * SQLite database initialisation and Supabase sync helpers.
 */

import * as SQLite from 'expo-sqlite'
import type { SupabaseClient } from '@supabase/supabase-js'
import { ALL_DDL } from './schema'

const DB_NAME = 'memory-cinema.db'

let _db: SQLite.SQLiteDatabase | null = null

/** Opens (or reuses) the SQLite database connection. */
export function openDatabase(): SQLite.SQLiteDatabase {
  if (!_db) {
    _db = SQLite.openDatabaseSync(DB_NAME)
  }
  return _db
}

/** Creates all tables and indexes if they don't exist. */
export async function initDb(): Promise<void> {
  const db = openDatabase()
  for (const ddl of ALL_DDL) {
    db.execSync(ddl)
  }
  console.log(JSON.stringify({ level: 'info', msg: 'sqlite_init_complete', db: DB_NAME }))
}

// ── Remote → Local ────────────────────────────────────────────────────────────

export interface LocalMemory {
  id: string
  user_id: string
  title: string
  description: string | null
  date: string
  location: string | null
  emotion: string | null
  tags: string | null // JSON string
  media_uris: string | null // JSON string
  thumbnail: string | null
  sync_status: 'synced' | 'pending' | 'conflict'
  created_at: string
  updated_at: string
}

/**
 * Pulls memories from Supabase and upserts them into the local SQLite store.
 * Only fetches rows updated after the most recent local updated_at timestamp.
 */
export async function syncMemoriesToLocal(
  supabaseClient: SupabaseClient,
): Promise<{ upserted: number; errors: number }> {
  const db = openDatabase()

  // Find the most recent local timestamp to use as the cursor
  const row = db.getFirstSync<{ max_updated: string | null }>(
    'SELECT MAX(updated_at) as max_updated FROM memories',
  )
  const since = row?.max_updated ?? '1970-01-01T00:00:00Z'

  const { data: remoteMemories, error } = await supabaseClient
    .from('memories')
    .select(
      'id, user_id, title, description, date, location, emotion, tags, media_uris, thumbnail, created_at, updated_at',
    )
    .gt('updated_at', since)
    .order('updated_at', { ascending: true })

  if (error) {
    console.error(
      JSON.stringify({ level: 'error', msg: 'sync_to_local_fetch_failed', err: error.message }),
    )
    return { upserted: 0, errors: 1 }
  }

  let upserted = 0
  let errors = 0

  for (const m of remoteMemories ?? []) {
    try {
      db.runSync(
        `INSERT INTO memories
           (id, user_id, title, description, date, location, emotion, tags, media_uris, thumbnail, sync_status, created_at, updated_at)
         VALUES
           (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced', ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           title = excluded.title,
           description = excluded.description,
           date = excluded.date,
           location = excluded.location,
           emotion = excluded.emotion,
           tags = excluded.tags,
           media_uris = excluded.media_uris,
           thumbnail = excluded.thumbnail,
           sync_status = 'synced',
           updated_at = excluded.updated_at`,
        [
          m.id,
          m.user_id,
          m.title,
          m.description ?? null,
          m.date,
          m.location ?? null,
          m.emotion ?? null,
          typeof m.tags === 'string' ? m.tags : JSON.stringify(m.tags ?? []),
          typeof m.media_uris === 'string' ? m.media_uris : JSON.stringify(m.media_uris ?? []),
          m.thumbnail ?? null,
          m.created_at,
          m.updated_at,
        ],
      )
      upserted++
    } catch (err) {
      console.error(
        JSON.stringify({ level: 'error', msg: 'sync_upsert_failed', id: m.id, err: String(err) }),
      )
      errors++
    }
  }

  console.log(JSON.stringify({ level: 'info', msg: 'sync_to_local_done', upserted, errors }))
  return { upserted, errors }
}

// ── Local → Remote ────────────────────────────────────────────────────────────

/**
 * Pushes locally-created/edited memories to Supabase.
 * @param pendingIds  IDs of local rows with sync_status = 'pending'
 */
export async function syncMemoriesFromLocal(
  supabaseClient: SupabaseClient,
  pendingIds: string[],
): Promise<{ synced: number; errors: number }> {
  if (pendingIds.length === 0) return { synced: 0, errors: 0 }

  const db = openDatabase()
  let synced = 0
  let errors = 0

  for (const id of pendingIds) {
    const row = db.getFirstSync<LocalMemory>('SELECT * FROM memories WHERE id = ?', [id])
    if (!row) continue

    const payload = {
      id: row.id,
      user_id: row.user_id,
      title: row.title,
      description: row.description,
      date: row.date,
      location: row.location,
      emotion: row.emotion,
      tags: row.tags ? JSON.parse(row.tags) : [],
      media_uris: row.media_uris ? JSON.parse(row.media_uris) : [],
      thumbnail: row.thumbnail,
      updated_at: row.updated_at,
    }

    const { error } = await supabaseClient.from('memories').upsert(payload)

    if (error) {
      console.error(
        JSON.stringify({ level: 'error', msg: 'sync_from_local_failed', id, err: error.message }),
      )
      errors++
    } else {
      db.runSync("UPDATE memories SET sync_status = 'synced' WHERE id = ?", [id])
      synced++
    }
  }

  console.log(JSON.stringify({ level: 'info', msg: 'sync_from_local_done', synced, errors }))
  return { synced, errors }
}
