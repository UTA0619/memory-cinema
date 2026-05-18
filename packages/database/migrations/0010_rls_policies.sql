-- Migration: 0010_rls_policies.sql
-- Enables Row Level Security on core tables and defines per-user access policies.

-- ============================================================
-- memories
-- ============================================================
ALTER TABLE memories ENABLE ROW LEVEL SECURITY;

-- Users can only read their own memories (or memories shared with them)
CREATE POLICY "memories_select_own"
  ON memories
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR id IN (
      SELECT memory_id FROM render_shares WHERE share_token IS NOT NULL
    )
  );

-- Users can only insert memories for themselves
CREATE POLICY "memories_insert_own"
  ON memories
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can only update their own memories
CREATE POLICY "memories_update_own"
  ON memories
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can only delete their own memories
CREATE POLICY "memories_delete_own"
  ON memories
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- render_jobs
-- ============================================================
ALTER TABLE render_jobs ENABLE ROW LEVEL SECURITY;

-- Users can read their own render jobs
CREATE POLICY "render_jobs_select_own"
  ON render_jobs
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert render jobs for themselves
CREATE POLICY "render_jobs_insert_own"
  ON render_jobs
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own render jobs (e.g. cancel)
CREATE POLICY "render_jobs_update_own"
  ON render_jobs
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own render jobs
CREATE POLICY "render_jobs_delete_own"
  ON render_jobs
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- user_profiles
-- ============================================================
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile
CREATE POLICY "user_profiles_select_own"
  ON user_profiles
  FOR SELECT
  USING (auth.uid() = id);

-- Users can insert their own profile (on sign-up)
CREATE POLICY "user_profiles_insert_own"
  ON user_profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "user_profiles_update_own"
  ON user_profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Users cannot delete their profile (hard-delete is handled via the GDPR deletion API)
-- No DELETE policy — default deny.

-- ============================================================
-- render_shares (public read via share_token)
-- ============================================================
ALTER TABLE render_shares ENABLE ROW LEVEL SECURITY;

-- Anyone can read a share row by token (for public share pages)
CREATE POLICY "render_shares_select_public"
  ON render_shares
  FOR SELECT
  USING (share_token IS NOT NULL);

-- Users can insert shares for their own render jobs
CREATE POLICY "render_shares_insert_own"
  ON render_shares
  FOR INSERT
  WITH CHECK (
    auth.uid() = (SELECT user_id FROM render_jobs WHERE id = render_job_id)
  );

-- Users can update shares they own
CREATE POLICY "render_shares_update_own"
  ON render_shares
  FOR UPDATE
  USING (
    auth.uid() = (SELECT user_id FROM render_jobs WHERE id = render_job_id)
  );

-- Users can delete shares they own
CREATE POLICY "render_shares_delete_own"
  ON render_shares
  FOR DELETE
  USING (
    auth.uid() = (SELECT user_id FROM render_jobs WHERE id = render_job_id)
  );

-- ============================================================
-- Service role bypass
-- All policies above use auth.uid() which is NULL for service-role calls.
-- The service role bypasses RLS by default in Supabase (no additional config needed).
-- ============================================================
