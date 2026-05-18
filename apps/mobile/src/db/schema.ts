/* eslint-disable */
/**
 * SQLite schema DDL strings for offline memory storage.
 * Used by initDb() to set up local tables on first launch.
 */

export const CREATE_MEMORIES_TABLE = `
  CREATE TABLE IF NOT EXISTS memories (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL,
    title       TEXT NOT NULL,
    description TEXT,
    date        TEXT NOT NULL,
    location    TEXT,
    emotion     TEXT,
    tags        TEXT,
    media_uris  TEXT,
    thumbnail   TEXT,
    sync_status TEXT NOT NULL DEFAULT 'synced',
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );
`

export const CREATE_SCENES_TABLE = `
  CREATE TABLE IF NOT EXISTS scenes (
    id          TEXT PRIMARY KEY,
    memory_id   TEXT NOT NULL REFERENCES memories(id) ON DELETE CASCADE,
    order_index INTEGER NOT NULL DEFAULT 0,
    media_uri   TEXT,
    caption     TEXT,
    emotion     TEXT,
    duration_ms INTEGER DEFAULT 3000,
    sync_status TEXT NOT NULL DEFAULT 'synced',
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );
`

export const CREATE_MEMORIES_IDX = `
  CREATE INDEX IF NOT EXISTS idx_memories_user_id ON memories(user_id);
`

export const CREATE_MEMORIES_DATE_IDX = `
  CREATE INDEX IF NOT EXISTS idx_memories_date ON memories(date DESC);
`

export const CREATE_MEMORIES_SYNC_IDX = `
  CREATE INDEX IF NOT EXISTS idx_memories_sync ON memories(sync_status) WHERE sync_status != 'synced';
`

export const CREATE_SCENES_MEMORY_IDX = `
  CREATE INDEX IF NOT EXISTS idx_scenes_memory_id ON scenes(memory_id);
`

export const ALL_DDL = [
  CREATE_MEMORIES_TABLE,
  CREATE_SCENES_TABLE,
  CREATE_MEMORIES_IDX,
  CREATE_MEMORIES_DATE_IDX,
  CREATE_MEMORIES_SYNC_IDX,
  CREATE_SCENES_MEMORY_IDX,
] as const
