-- Migration: render history and version management
-- Tracks every render attempt per memory as an immutable log.
-- render_jobs is the live job table; render_versions is the append-only record.

-- Render versions table — immutable record of each completed/failed render
CREATE TABLE IF NOT EXISTS render_versions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id        UUID NOT NULL REFERENCES render_jobs(id) ON DELETE CASCADE,
  memory_id     UUID NOT NULL,
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  version       INTEGER NOT NULL,           -- 1-based, scoped per memory
  format        TEXT NOT NULL,              -- trailer | documentary
  style         TEXT NOT NULL,
  aspect_ratio  TEXT NOT NULL DEFAULT '16:9',
  output_url    TEXT,
  export_urls   JSONB,                      -- { "16:9": "...", "9:16": "...", "1:1": "..." }
  duration_s    REAL,
  file_size_b   BIGINT,
  narration_script TEXT,
  status        TEXT NOT NULL,              -- completed | failed
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Retention: free tier = 90 days, paid = 365 days; enforced by cleanup cron
  expires_at    TIMESTAMPTZ
);

-- Index for fast per-memory version listing (user-facing history view)
CREATE INDEX IF NOT EXISTS render_versions_memory_user
  ON render_versions (memory_id, user_id, created_at DESC);

-- Version number is unique per (memory_id, version)
CREATE UNIQUE INDEX IF NOT EXISTS render_versions_unique_version
  ON render_versions (memory_id, version);

-- RLS: users can only access their own render versions
ALTER TABLE render_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY render_versions_select
  ON render_versions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY render_versions_insert
  ON render_versions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Service role can delete (for expiry cleanup)
CREATE POLICY render_versions_delete
  ON render_versions FOR DELETE
  USING (auth.uid() = user_id OR current_role = 'service_role');


-- Function: create a new version record from a completed render job
-- Called by the render workflow via service role after upload succeeds.
CREATE OR REPLACE FUNCTION create_render_version(
  p_job_id      UUID,
  p_output_url  TEXT,
  p_duration_s  REAL,
  p_file_size_b BIGINT,
  p_plan        TEXT DEFAULT 'free'   -- 'free' | 'plus' | 'pro'
)
RETURNS render_versions
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_job         render_jobs%ROWTYPE;
  v_next_ver    INTEGER;
  v_expires_at  TIMESTAMPTZ;
  v_record      render_versions%ROWTYPE;
BEGIN
  SELECT * INTO v_job FROM render_jobs WHERE id = p_job_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Job % not found', p_job_id;
  END IF;

  -- Determine next version number for this memory
  SELECT COALESCE(MAX(version), 0) + 1
    INTO v_next_ver
    FROM render_versions
   WHERE memory_id = v_job.memory_id;

  -- Set expiry based on plan
  v_expires_at := CASE p_plan
    WHEN 'free'  THEN now() + INTERVAL '90 days'
    WHEN 'plus'  THEN now() + INTERVAL '365 days'
    WHEN 'pro'   THEN NULL  -- no expiry on Pro
    ELSE now() + INTERVAL '90 days'
  END;

  INSERT INTO render_versions (
    job_id, memory_id, user_id, version,
    format, style, aspect_ratio,
    output_url, duration_s, file_size_b,
    status, expires_at
  ) VALUES (
    p_job_id, v_job.memory_id, v_job.user_id, v_next_ver,
    v_job.format, v_job.style, v_job.aspect_ratio,
    p_output_url, p_duration_s, p_file_size_b,
    'completed', v_expires_at
  )
  RETURNING * INTO v_record;

  RETURN v_record;
END;
$$;


-- Cron cleanup: delete expired render versions and their R2 files
-- (R2 deletion triggered via Supabase Edge Function called by pg_cron)
-- Schedule: daily at 02:00 UTC
SELECT cron.schedule(
  'expire-render-versions',
  '0 2 * * *',
  $$
    DELETE FROM render_versions
     WHERE expires_at IS NOT NULL
       AND expires_at < now();
  $$
);
