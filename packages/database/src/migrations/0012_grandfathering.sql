-- Migration: 0012_grandfathering
-- Adds locked_price_id column to subscriptions table for grandfathered users.
-- When locked_price_id is set, automated price migration scripts must skip
-- this subscription and preserve the original pricing.

ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS locked_price_id TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS grandfathered_at TIMESTAMPTZ DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS grandfathered_reason TEXT DEFAULT NULL;

COMMENT ON COLUMN subscriptions.locked_price_id IS
  'When non-null, automated price migrations must not update this subscription''s price. '
  'The user retains legacy pricing indefinitely.';

COMMENT ON COLUMN subscriptions.grandfathered_at IS
  'Timestamp when the subscription was grandfathered (locked to legacy pricing).';

COMMENT ON COLUMN subscriptions.grandfathered_reason IS
  'Human-readable reason for grandfathering, e.g. "early_adopter_2024", "beta_tester".';

CREATE INDEX IF NOT EXISTS idx_subscriptions_locked_price_id
  ON subscriptions (locked_price_id)
  WHERE locked_price_id IS NOT NULL;
