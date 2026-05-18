-- Issue #142 – DAU Tracking
-- Daily Active User tracking table and aggregation views.

-- ============================================================
-- Table: dau_snapshots
-- Pre-aggregated daily/weekly/monthly active user counts.
-- Populated by a nightly aggregation job.
-- ============================================================
CREATE TABLE IF NOT EXISTS dau_snapshots (
  snapshot_date    DATE         NOT NULL,
  period           TEXT         NOT NULL CHECK (period IN ('dau', 'wau', 'mau')),
  active_users     INTEGER      NOT NULL DEFAULT 0,
  new_users        INTEGER      NOT NULL DEFAULT 0,
  returning_users  INTEGER      NOT NULL DEFAULT 0,
  renders_count    INTEGER      NOT NULL DEFAULT 0,
  shares_count     INTEGER      NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  PRIMARY KEY (snapshot_date, period)
);

CREATE INDEX IF NOT EXISTS idx_dau_snapshots_date
  ON dau_snapshots (snapshot_date DESC, period);

-- ============================================================
-- Function: upsert_dau_snapshot(target_date DATE)
-- Recalculates DAU/WAU/MAU for a given date and upserts into dau_snapshots.
-- Call nightly via pg_cron.
-- ============================================================
CREATE OR REPLACE FUNCTION upsert_dau_snapshot(target_date DATE DEFAULT CURRENT_DATE - 1)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_dau         INTEGER;
  v_wau         INTEGER;
  v_mau         INTEGER;
  v_new_users   INTEGER;
  v_renders     INTEGER;
  v_shares      INTEGER;
BEGIN
  -- DAU: users who were active on target_date
  SELECT COUNT(DISTINCT user_id) INTO v_dau
  FROM user_activity_days
  WHERE activity_date = target_date;

  -- WAU: users active in the 7 days ending on target_date
  SELECT COUNT(DISTINCT user_id) INTO v_wau
  FROM user_activity_days
  WHERE activity_date BETWEEN (target_date - 6) AND target_date;

  -- MAU: users active in the 30 days ending on target_date
  SELECT COUNT(DISTINCT user_id) INTO v_mau
  FROM user_activity_days
  WHERE activity_date BETWEEN (target_date - 29) AND target_date;

  -- New users: accounts created on target_date
  SELECT COUNT(*) INTO v_new_users
  FROM auth.users
  WHERE created_at::DATE = target_date;

  -- Renders completed on target_date
  SELECT COUNT(*) INTO v_renders
  FROM render_jobs
  WHERE status = 'completed'
    AND completed_at::DATE = target_date;

  -- Shares created on target_date
  SELECT COUNT(*) INTO v_shares
  FROM render_shares
  WHERE created_at::DATE = target_date;

  -- Upsert DAU row
  INSERT INTO dau_snapshots (snapshot_date, period, active_users, new_users, returning_users, renders_count, shares_count)
  VALUES (target_date, 'dau', v_dau, v_new_users, GREATEST(v_dau - v_new_users, 0), v_renders, v_shares)
  ON CONFLICT (snapshot_date, period) DO UPDATE SET
    active_users    = EXCLUDED.active_users,
    new_users       = EXCLUDED.new_users,
    returning_users = EXCLUDED.returning_users,
    renders_count   = EXCLUDED.renders_count,
    shares_count    = EXCLUDED.shares_count,
    created_at      = NOW();

  -- Upsert WAU row (keyed to the Sunday of that week)
  INSERT INTO dau_snapshots (snapshot_date, period, active_users, new_users, returning_users, renders_count, shares_count)
  VALUES (target_date, 'wau', v_wau, v_new_users, GREATEST(v_wau - v_new_users, 0), v_renders, v_shares)
  ON CONFLICT (snapshot_date, period) DO UPDATE SET
    active_users    = EXCLUDED.active_users,
    created_at      = NOW();

  -- Upsert MAU row
  INSERT INTO dau_snapshots (snapshot_date, period, active_users, new_users, returning_users, renders_count, shares_count)
  VALUES (target_date, 'mau', v_mau, v_new_users, GREATEST(v_mau - v_new_users, 0), v_renders, v_shares)
  ON CONFLICT (snapshot_date, period) DO UPDATE SET
    active_users    = EXCLUDED.active_users,
    created_at      = NOW();
END;
$$;

COMMENT ON TABLE dau_snapshots IS
  'Pre-aggregated DAU/WAU/MAU snapshots. Populated by upsert_dau_snapshot() nightly.';

COMMENT ON FUNCTION upsert_dau_snapshot IS
  'Recalculates and upserts DAU, WAU, MAU for a given date. Schedule nightly at 01:00 UTC.';

-- Schedule nightly via pg_cron (run once after pg_cron extension is enabled):
-- SELECT cron.schedule('upsert-dau', '0 1 * * *',
--   $$SELECT upsert_dau_snapshot(CURRENT_DATE - 1)$$);
