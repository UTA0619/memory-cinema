-- Migration: Future Memory System data model
-- "Future Memories" are user-authored intentions, goals, and dreams
-- that can be rendered as cinematic trailers and locked until a target date.

-- Future memories table
CREATE TABLE IF NOT EXISTS future_memories (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  description     TEXT,
  -- The emotion the user imagines feeling when this comes true
  intended_emotion TEXT NOT NULL DEFAULT 'joy',
  -- Category of future memory
  category        TEXT NOT NULL DEFAULT 'goal',  -- goal | dream | intention | milestone | anniversary
  -- Target date: when this future memory "happens" or is revealed
  target_date     DATE,
  -- Reveal date: when the time capsule unlocks (may be same as target_date)
  reveal_date     TIMESTAMPTZ,
  -- Capsule status lifecycle
  status          TEXT NOT NULL DEFAULT 'draft',  -- draft | active | revealed | expired | cancelled
  -- AI-generated future scenario content
  scenario_text   TEXT,
  scenario_scenes JSONB,                          -- array of { sceneIndex, imagePrompt, narration }
  -- Vision board: up to 9 user-uploaded images
  vision_images   JSONB,                          -- array of { url, caption }
  -- Render outputs
  render_job_id   UUID REFERENCES render_jobs(id),
  output_url      TEXT,
  thumbnail_url   TEXT,
  -- Lifecycle timestamps
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  revealed_at     TIMESTAMPTZ,
  CONSTRAINT valid_emotion   CHECK (intended_emotion IN ('joy','nostalgia','melancholy','excitement','peace','tension','love')),
  CONSTRAINT valid_category  CHECK (category IN ('goal','dream','intention','milestone','anniversary')),
  CONSTRAINT valid_status    CHECK (status IN ('draft','active','revealed','expired','cancelled'))
);

CREATE INDEX IF NOT EXISTS future_memories_user
  ON future_memories (user_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS future_memories_reveal
  ON future_memories (reveal_date)
  WHERE status = 'active';

ALTER TABLE future_memories ENABLE ROW LEVEL SECURITY;

CREATE POLICY future_memories_owner
  ON future_memories
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);


-- Future memory goals — structured goal tracking attached to a future memory
CREATE TABLE IF NOT EXISTS future_memory_goals (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  future_memory_id  UUID NOT NULL REFERENCES future_memories(id) ON DELETE CASCADE,
  user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  description       TEXT,
  target_value      NUMERIC,     -- e.g. "run 5km", target_value=5, unit='km'
  current_value     NUMERIC DEFAULT 0,
  unit              TEXT,
  deadline          DATE,
  completed_at      TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS future_memory_goals_memory
  ON future_memory_goals (future_memory_id);

ALTER TABLE future_memory_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY future_memory_goals_owner
  ON future_memory_goals
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);


-- Trigger: update future_memories.updated_at on row change
CREATE OR REPLACE FUNCTION touch_future_memory_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER future_memories_updated_at
  BEFORE UPDATE ON future_memories
  FOR EACH ROW EXECUTE FUNCTION touch_future_memory_updated_at();


-- Cron: reveal time capsules whose reveal_date has passed
-- Runs every 15 minutes; triggers a Supabase Edge Function to send
-- the "Your future memory is ready" notification and update status.
SELECT cron.schedule(
  'reveal-future-memories',
  '*/15 * * * *',
  $$
    UPDATE future_memories
       SET status = 'revealed',
           revealed_at = now()
     WHERE status = 'active'
       AND reveal_date IS NOT NULL
       AND reveal_date <= now();
  $$
);
