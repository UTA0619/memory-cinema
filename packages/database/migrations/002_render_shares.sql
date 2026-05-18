-- Migration: 002_render_shares
-- EPIC 7 — Viral Sharing System
-- Creates render_shares table for public shareable links

CREATE TABLE IF NOT EXISTS render_shares (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  render_job_id   UUID NOT NULL,
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  share_token     TEXT NOT NULL UNIQUE,
  video_url       TEXT NOT NULL,
  thumbnail_url   TEXT,
  memory_title    TEXT NOT NULL,
  event_tags      TEXT[] NOT NULL DEFAULT '{}',
  expires_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_render_shares_token
  ON render_shares (share_token);

CREATE INDEX IF NOT EXISTS idx_render_shares_render_job
  ON render_shares (render_job_id);

CREATE INDEX IF NOT EXISTS idx_render_shares_user
  ON render_shares (user_id);

-- Row-level security: public read by token, owner-only write
ALTER TABLE render_shares ENABLE ROW LEVEL SECURITY;

CREATE POLICY render_shares_public_read
  ON render_shares FOR SELECT
  USING (true);

CREATE POLICY render_shares_owner_insert
  ON render_shares FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY render_shares_owner_delete
  ON render_shares FOR DELETE
  USING (user_id = auth.uid());
