-- Issue #140 – D7/D30 Retention Metrics
-- Materialized view for cohort-based user retention analysis.
-- Tracks what percentage of users return on Day 1, Day 7, and Day 30 after signup.

-- ============================================================
-- Table: user_activity_days
-- One row per (user_id, activity_date) for DAU calculation
-- ============================================================
CREATE TABLE IF NOT EXISTS user_activity_days (
  user_id      UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_date DATE       NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, activity_date)
);

CREATE INDEX IF NOT EXISTS idx_user_activity_days_date
  ON user_activity_days (activity_date DESC);

-- ============================================================
-- Materialized view: cohort_retention
-- Cohort = week of signup (Monday-anchored ISO week)
-- Measures: retained users at Day 1, Day 7, Day 30
-- ============================================================
CREATE MATERIALIZED VIEW IF NOT EXISTS cohort_retention AS
WITH cohorts AS (
  SELECT
    id                                                          AS user_id,
    DATE_TRUNC('week', created_at)::DATE                        AS cohort_week,
    created_at::DATE                                            AS signup_date
  FROM auth.users
  WHERE created_at >= NOW() - INTERVAL '1 year'
),
activity AS (
  SELECT
    c.user_id,
    c.cohort_week,
    c.signup_date,
    a.activity_date,
    (a.activity_date - c.signup_date)                           AS days_since_signup
  FROM cohorts c
  JOIN user_activity_days a ON a.user_id = c.user_id
),
cohort_sizes AS (
  SELECT
    cohort_week,
    COUNT(DISTINCT user_id)                                     AS cohort_size
  FROM cohorts
  GROUP BY cohort_week
),
retention_counts AS (
  SELECT
    cohort_week,
    COUNT(DISTINCT CASE WHEN days_since_signup = 1  THEN user_id END) AS retained_d1,
    COUNT(DISTINCT CASE WHEN days_since_signup = 7  THEN user_id END) AS retained_d7,
    COUNT(DISTINCT CASE WHEN days_since_signup = 14 THEN user_id END) AS retained_d14,
    COUNT(DISTINCT CASE WHEN days_since_signup = 30 THEN user_id END) AS retained_d30
  FROM activity
  GROUP BY cohort_week
)
SELECT
  cs.cohort_week,
  cs.cohort_size,
  rc.retained_d1,
  rc.retained_d7,
  rc.retained_d14,
  rc.retained_d30,
  ROUND((rc.retained_d1  * 100.0 / NULLIF(cs.cohort_size, 0)), 2) AS retention_rate_d1,
  ROUND((rc.retained_d7  * 100.0 / NULLIF(cs.cohort_size, 0)), 2) AS retention_rate_d7,
  ROUND((rc.retained_d14 * 100.0 / NULLIF(cs.cohort_size, 0)), 2) AS retention_rate_d14,
  ROUND((rc.retained_d30 * 100.0 / NULLIF(cs.cohort_size, 0)), 2) AS retention_rate_d30
FROM cohort_sizes cs
LEFT JOIN retention_counts rc USING (cohort_week)
ORDER BY cs.cohort_week DESC;

CREATE UNIQUE INDEX IF NOT EXISTS idx_cohort_retention_week
  ON cohort_retention (cohort_week);

-- Refresh this view nightly via a cron job:
--   SELECT cron.schedule('refresh-cohort-retention', '0 3 * * *',
--     $$REFRESH MATERIALIZED VIEW CONCURRENTLY cohort_retention$$);

COMMENT ON MATERIALIZED VIEW cohort_retention IS
  'Weekly cohort retention rates at D1, D7, D14, D30. Refresh nightly.';
