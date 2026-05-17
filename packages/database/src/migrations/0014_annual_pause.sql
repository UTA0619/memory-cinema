-- Migration: 0014_annual_pause
-- Adds annual plan support and pause state tracking to subscriptions

ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS billing_interval     TEXT DEFAULT 'month' CHECK (billing_interval IN ('month', 'year')),
  ADD COLUMN IF NOT EXISTS stripe_schedule_id   TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS paused_at            TIMESTAMPTZ DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS resume_at            TIMESTAMPTZ DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS pause_reason         TEXT DEFAULT NULL;

COMMENT ON COLUMN subscriptions.billing_interval IS 'monthly or annual billing cycle';
COMMENT ON COLUMN subscriptions.stripe_schedule_id IS
  'Stripe subscription schedule ID used for annual billing and pause/resume flows';
COMMENT ON COLUMN subscriptions.paused_at IS 'When the subscription was paused';
COMMENT ON COLUMN subscriptions.resume_at IS 'Scheduled resume date (end of pause period)';

CREATE INDEX IF NOT EXISTS idx_subscriptions_schedule_id
  ON subscriptions (stripe_schedule_id)
  WHERE stripe_schedule_id IS NOT NULL;
