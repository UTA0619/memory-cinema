-- Migration: 004_referral_conversions
-- EPIC 7 — Viral Sharing System
-- Referral conversion tracking with Stripe coupon issuance

CREATE TABLE IF NOT EXISTS referral_conversions (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id       UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  referred_user_id  UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  converted_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  stripe_coupon_id  TEXT,
  -- Prevent duplicate conversions for the same referred user
  UNIQUE (referred_user_id)
);

CREATE INDEX IF NOT EXISTS idx_referral_conversions_referrer
  ON referral_conversions (referrer_id);

CREATE INDEX IF NOT EXISTS idx_referral_conversions_referred
  ON referral_conversions (referred_user_id);

-- RLS: referrer can see their own conversions
ALTER TABLE referral_conversions ENABLE ROW LEVEL SECURITY;

CREATE POLICY referral_conversions_owner_select
  ON referral_conversions FOR SELECT
  USING (referrer_id = auth.uid());

CREATE POLICY referral_conversions_service_insert
  ON referral_conversions FOR INSERT
  WITH CHECK (true); -- service role only; enforced at application layer
