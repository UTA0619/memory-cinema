-- Migration: 0013_referral_codes
-- Referral code system with Stripe coupon integration

CREATE TABLE IF NOT EXISTS referral_codes (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id         UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  code                  TEXT NOT NULL UNIQUE,
  stripe_coupon_id      TEXT NOT NULL,          -- Stripe coupon applied to referred users
  discount_percent      INTEGER,                -- e.g. 20 for 20% off
  discount_amount_cents INTEGER,                -- fixed amount discount in cents
  duration              TEXT NOT NULL DEFAULT 'once', -- 'once' | 'repeating' | 'forever'
  duration_in_months    INTEGER,                -- only for 'repeating'
  max_redemptions       INTEGER DEFAULT 10,     -- null = unlimited
  redemption_count      INTEGER NOT NULL DEFAULT 0,
  is_active             BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at            TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_referral_codes_owner ON referral_codes (owner_user_id);
CREATE INDEX IF NOT EXISTS idx_referral_codes_code ON referral_codes (code);

-- Track which users have redeemed which referral codes
CREATE TABLE IF NOT EXISTS referral_redemptions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_code_id  UUID NOT NULL REFERENCES referral_codes(id) ON DELETE CASCADE,
  referrer_user_id  UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  referred_user_id  UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  stripe_coupon_id  TEXT NOT NULL,
  redeemed_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT referral_redemptions_referred_unique UNIQUE (referred_user_id, referral_code_id)
);

CREATE INDEX IF NOT EXISTS idx_referral_redemptions_code ON referral_redemptions (referral_code_id);
CREATE INDEX IF NOT EXISTS idx_referral_redemptions_referred ON referral_redemptions (referred_user_id);
