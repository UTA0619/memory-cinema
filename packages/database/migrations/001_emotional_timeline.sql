-- Migration: 001_emotional_timeline
-- EPIC 8 — Emotional Timeline Engine
-- Creates emotion_aggregations and life_chapters tables

-- Emotion aggregations: one row per user per date per emotion
CREATE TABLE IF NOT EXISTS emotion_aggregations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date          DATE NOT NULL,
  emotion       TEXT NOT NULL CHECK (emotion IN ('joy','melancholy','nostalgia','anticipation','grief','wonder','love')),
  score         NUMERIC(5,4) NOT NULL CHECK (score >= 0 AND score <= 1),
  memory_count  INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, date, emotion)
);

CREATE INDEX IF NOT EXISTS idx_emotion_aggregations_user_date
  ON emotion_aggregations (user_id, date DESC);

CREATE INDEX IF NOT EXISTS idx_emotion_aggregations_user_emotion
  ON emotion_aggregations (user_id, emotion);

-- Life chapters: named emotional periods detected by AI
CREATE TABLE IF NOT EXISTS life_chapters (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name             TEXT NOT NULL,
  start_date       DATE NOT NULL,
  end_date         DATE NOT NULL,
  dominant_emotion TEXT NOT NULL CHECK (dominant_emotion IN ('joy','melancholy','nostalgia','anticipation','grief','wonder','love')),
  memory_count     INTEGER NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT life_chapters_date_order CHECK (end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS idx_life_chapters_user_id
  ON life_chapters (user_id);

CREATE INDEX IF NOT EXISTS idx_life_chapters_user_start_date
  ON life_chapters (user_id, start_date DESC);

-- Row-level security
ALTER TABLE emotion_aggregations ENABLE ROW LEVEL SECURITY;
ALTER TABLE life_chapters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own emotion_aggregations"
  ON emotion_aggregations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can write emotion_aggregations"
  ON emotion_aggregations FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "Users can read own life_chapters"
  ON life_chapters FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can write life_chapters"
  ON life_chapters FOR ALL
  USING (auth.role() = 'service_role');

-- Print orders table (used by #88)
CREATE TABLE IF NOT EXISTS print_orders (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  export_job_id   UUID,
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','shipped','cancelled')),
  shipping_address JSONB,
  product_type    TEXT NOT NULL DEFAULT 'photobook',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE print_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own print_orders"
  ON print_orders FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own print_orders"
  ON print_orders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Timeline export jobs table (used by #88)
CREATE TABLE IF NOT EXISTS timeline_export_jobs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','complete','failed')),
  format      TEXT NOT NULL DEFAULT 'pdf' CHECK (format IN ('pdf','csv','json')),
  output_url  TEXT,
  error       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE timeline_export_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own export_jobs"
  ON timeline_export_jobs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own export_jobs"
  ON timeline_export_jobs FOR INSERT
  WITH CHECK (auth.uid() = user_id);
