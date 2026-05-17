-- Migration: 0011_increment_usage_rpc
-- Atomic upsert function for incrementing subscription_usage counters

CREATE OR REPLACE FUNCTION increment_subscription_usage(
  p_user_id         UUID,
  p_year_month      CHAR(7),
  p_render_count    INTEGER,
  p_ai_cost_cents   INTEGER,
  p_storage_bytes   BIGINT,
  p_now             TIMESTAMPTZ
)
RETURNS VOID
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO subscription_usage
    (user_id, year_month, render_count, ai_cost_cents, storage_bytes, created_at, updated_at)
  VALUES
    (p_user_id, p_year_month, p_render_count, p_ai_cost_cents, p_storage_bytes, p_now, p_now)
  ON CONFLICT (user_id, year_month)
  DO UPDATE SET
    render_count  = subscription_usage.render_count  + EXCLUDED.render_count,
    ai_cost_cents = subscription_usage.ai_cost_cents + EXCLUDED.ai_cost_cents,
    storage_bytes = subscription_usage.storage_bytes + EXCLUDED.storage_bytes,
    updated_at    = EXCLUDED.updated_at;
END;
$$;
