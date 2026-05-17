-- Migration: 005_gift_deliveries
-- EPIC 7 — Viral Sharing System
-- Gift delivery scheduling for sharing memories with recipients

CREATE TABLE IF NOT EXISTS gift_deliveries (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id       UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recipient_email TEXT        NOT NULL,
  render_job_id   UUID        NOT NULL,
  message         TEXT,
  deliver_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  delivered_at    TIMESTAMPTZ,
  status          TEXT        NOT NULL DEFAULT 'pending'
                              CHECK (status IN ('pending', 'delivered', 'failed', 'cancelled')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gift_deliveries_sender
  ON gift_deliveries (sender_id);

CREATE INDEX IF NOT EXISTS idx_gift_deliveries_pending
  ON gift_deliveries (deliver_at)
  WHERE status = 'pending';

-- RLS: senders can manage their own gifts
ALTER TABLE gift_deliveries ENABLE ROW LEVEL SECURITY;

CREATE POLICY gift_deliveries_owner_select
  ON gift_deliveries FOR SELECT
  USING (sender_id = auth.uid());

CREATE POLICY gift_deliveries_owner_insert
  ON gift_deliveries FOR INSERT
  WITH CHECK (sender_id = auth.uid());

CREATE POLICY gift_deliveries_owner_update
  ON gift_deliveries FOR UPDATE
  USING (sender_id = auth.uid());
