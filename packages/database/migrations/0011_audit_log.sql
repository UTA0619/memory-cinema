-- Migration: 0011_audit_log.sql
-- Creates an audit_log table that records sensitive data-access and mutation events.

CREATE TABLE IF NOT EXISTS audit_log (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Who performed the action
  actor_id      UUID        REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_type    TEXT        NOT NULL CHECK (actor_type IN ('user', 'service', 'admin', 'system')),

  -- What was accessed or changed
  action        TEXT        NOT NULL,   -- e.g. 'memory.read', 'render_job.create', 'user.export', 'user.delete'
  resource_type TEXT        NOT NULL,   -- e.g. 'memory', 'render_job', 'user_profile'
  resource_id   UUID,                   -- PK of the affected row (nullable for bulk/list actions)

  -- Request context
  ip_address    INET,
  user_agent    TEXT,
  request_id    TEXT,                   -- Vercel/tracing request ID

  -- Optional structured metadata (diff, filter params, etc.)
  metadata      JSONB       DEFAULT '{}'::jsonb,

  -- Outcome
  status        TEXT        NOT NULL DEFAULT 'success' CHECK (status IN ('success', 'failure', 'blocked'))
);

-- Index for per-actor queries (e.g. "show me everything this user did")
CREATE INDEX audit_log_actor_id_idx ON audit_log (actor_id, created_at DESC);

-- Index for per-resource queries (e.g. "who accessed this memory?")
CREATE INDEX audit_log_resource_idx ON audit_log (resource_type, resource_id, created_at DESC);

-- Index for time-range queries
CREATE INDEX audit_log_created_at_idx ON audit_log (created_at DESC);

-- RLS: only service role can read/write audit log (no user-facing SELECT)
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- No policies are defined here — the service role bypasses RLS and is the only writer.
-- Admins access the audit log directly via the Supabase Dashboard or a secured admin API.

COMMENT ON TABLE audit_log IS
  'Append-only log of sensitive data-access and mutation events for GDPR and security auditing.';
COMMENT ON COLUMN audit_log.action IS
  'Dot-namespaced action string, e.g. memory.read, render_job.create, user.export.';
COMMENT ON COLUMN audit_log.actor_type IS
  'user = authenticated end-user; service = internal service-role call; admin = admin panel; system = automated job.';
