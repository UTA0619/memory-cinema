-- Migration: 003_render_shares_view_count
-- EPIC 7 — Viral Sharing System
-- Adds view_count to render_shares (spec requirement for issue #72)

ALTER TABLE render_shares
  ADD COLUMN IF NOT EXISTS view_count INTEGER NOT NULL DEFAULT 0;
