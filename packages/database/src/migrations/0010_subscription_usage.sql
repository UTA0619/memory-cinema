-- Migration: 0010_subscription_usage
-- Creates subscription_usage table to track per-user per-month usage metrics

CREATE TABLE IF NOT EXISTS subscription_usage (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  year_month      CHAR(7) NOT NULL,          -- e.g. '2025-05'
  render_count    INTEGER NOT NULL DEFAULT 0,
  ai_cost_cents   INTEGER NOT NULL DEFAULT 0, -- Accumulated AI API cost in USD cents
  storage_bytes   BIGINT  NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT subscription_usage_user_month_unique UNIQUE (user_id, year_month)
);

CREATE INDEX IF NOT EXISTS idx_subscription_usage_user_id ON subscription_usage (user_id);
CREATE INDEX IF NOT EXISTS idx_subscription_usage_year_month ON subscription_usage (year_month);

-- Payment dunning attempts table (needed by Edge Function in #55)
CREATE TABLE IF NOT EXISTS payment_dunning_attempts (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                     UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  stripe_invoice_id           TEXT NOT NULL,
  stripe_subscription_id      TEXT NOT NULL,
  stripe_customer_id          TEXT NOT NULL,
  attempt_count               INTEGER NOT NULL DEFAULT 1,
  amount_due                  INTEGER NOT NULL,
  currency                    TEXT NOT NULL DEFAULT 'usd',
  hosted_invoice_url          TEXT,
  next_payment_attempt_at     TIMESTAMPTZ,
  email_sent                  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dunning_user_id ON payment_dunning_attempts (user_id);
CREATE INDEX IF NOT EXISTS idx_dunning_invoice_id ON payment_dunning_attempts (stripe_invoice_id);
