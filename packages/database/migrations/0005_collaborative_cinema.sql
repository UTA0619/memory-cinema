-- Migration: collaborative memory cinema
-- Allows memory owners to invite co-contributors who can add scenes,
-- suggest edits, and trigger re-renders on shared memories.

-- Memory collaborators table
CREATE TABLE IF NOT EXISTS memory_collaborators (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  memory_id       UUID NOT NULL,
  owner_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  collaborator_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  -- Invite flow: token sent by email, redeemed to set collaborator_id
  invite_email    TEXT NOT NULL,
  invite_token    TEXT UNIQUE,          -- NULL once accepted
  invite_expires_at TIMESTAMPTZ,
  role            TEXT NOT NULL DEFAULT 'viewer',  -- viewer | contributor | editor
  status          TEXT NOT NULL DEFAULT 'pending', -- pending | accepted | revoked
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  accepted_at     TIMESTAMPTZ,
  CONSTRAINT valid_role   CHECK (role IN ('viewer', 'contributor', 'editor')),
  CONSTRAINT valid_status CHECK (status IN ('pending', 'accepted', 'revoked'))
);

CREATE INDEX IF NOT EXISTS memory_collaborators_memory
  ON memory_collaborators (memory_id, status);

CREATE INDEX IF NOT EXISTS memory_collaborators_user
  ON memory_collaborators (collaborator_id, status);

CREATE UNIQUE INDEX IF NOT EXISTS memory_collaborators_unique_pair
  ON memory_collaborators (memory_id, invite_email);

ALTER TABLE memory_collaborators ENABLE ROW LEVEL SECURITY;

-- Owner can see all collaborators on their memories
CREATE POLICY collabs_owner_select
  ON memory_collaborators FOR SELECT
  USING (auth.uid() = owner_id);

-- Accepted collaborators can see their own row
CREATE POLICY collabs_self_select
  ON memory_collaborators FOR SELECT
  USING (auth.uid() = collaborator_id);

-- Only owner can insert invites
CREATE POLICY collabs_owner_insert
  ON memory_collaborators FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

-- Owner can update (revoke); collaborator can update their own row (accept)
CREATE POLICY collabs_update
  ON memory_collaborators FOR UPDATE
  USING (auth.uid() = owner_id OR auth.uid() = collaborator_id);

-- Owner can delete
CREATE POLICY collabs_owner_delete
  ON memory_collaborators FOR DELETE
  USING (auth.uid() = owner_id);


-- Collaborative scene contributions
-- Contributors submit scenes; owner approves before they appear in renders
CREATE TABLE IF NOT EXISTS scene_contributions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  memory_id       UUID NOT NULL,
  contributor_id  UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scene_index     INTEGER,              -- NULL = append at end
  image_url       TEXT NOT NULL,
  caption         TEXT,
  duration_seconds REAL NOT NULL DEFAULT 4.0,
  status          TEXT NOT NULL DEFAULT 'pending',  -- pending | approved | rejected
  reviewed_by     UUID REFERENCES auth.users(id),
  reviewed_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT valid_contribution_status CHECK (status IN ('pending', 'approved', 'rejected'))
);

CREATE INDEX IF NOT EXISTS scene_contributions_memory
  ON scene_contributions (memory_id, status);

ALTER TABLE scene_contributions ENABLE ROW LEVEL SECURITY;

-- Contributors see their own submissions
CREATE POLICY contributions_self_select
  ON scene_contributions FOR SELECT
  USING (auth.uid() = contributor_id);

-- Memory owners see all submissions for their memories (via sub-select)
CREATE POLICY contributions_owner_select
  ON scene_contributions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM memories m WHERE m.id = memory_id AND m.user_id = auth.uid()
    )
  );

CREATE POLICY contributions_insert
  ON scene_contributions FOR INSERT
  WITH CHECK (
    auth.uid() = contributor_id
    AND EXISTS (
      SELECT 1 FROM memory_collaborators mc
       WHERE mc.memory_id = scene_contributions.memory_id
         AND mc.collaborator_id = auth.uid()
         AND mc.status = 'accepted'
         AND mc.role IN ('contributor', 'editor')
    )
  );

CREATE POLICY contributions_owner_update
  ON scene_contributions FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM memories m WHERE m.id = memory_id AND m.user_id = auth.uid()
    )
  );


-- Function: accept a collaboration invite via token
CREATE OR REPLACE FUNCTION accept_collaboration_invite(
  p_token TEXT,
  p_user_id UUID
)
RETURNS memory_collaborators
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_collab memory_collaborators%ROWTYPE;
BEGIN
  SELECT * INTO v_collab
    FROM memory_collaborators
   WHERE invite_token = p_token
     AND status = 'pending'
     AND (invite_expires_at IS NULL OR invite_expires_at > now());

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid or expired invite token';
  END IF;

  UPDATE memory_collaborators
     SET collaborator_id = p_user_id,
         status = 'accepted',
         accepted_at = now(),
         invite_token = NULL  -- consume token
   WHERE id = v_collab.id
   RETURNING * INTO v_collab;

  RETURN v_collab;
END;
$$;
