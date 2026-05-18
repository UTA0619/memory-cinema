/* eslint-disable */
/**
 * DELETE /api/user/delete
 *
 * GDPR Article 17 – Right to Erasure ("right to be forgotten").
 * Permanently deletes all personal data for the authenticated user in cascade order,
 * then removes the auth account from Supabase.
 *
 * This operation is irreversible. The client should prompt for confirmation before calling.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { captureException } from '@/lib/monitoring'

function serviceClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

export async function DELETE(request: NextRequest) {
  const userId = request.headers.get('x-user-id')
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = serviceClient()

  try {
    // 1. Delete render shares (depends on render_jobs)
    const { error: sharesError } = await db
      .from('render_shares')
      .delete()
      .in('render_job_id', db.from('render_jobs').select('id').eq('user_id', userId))
    if (sharesError) throw sharesError

    // 2. Delete render jobs
    const { error: renderError } = await db.from('render_jobs').delete().eq('user_id', userId)
    if (renderError) throw renderError

    // 3. Delete memories
    const { error: memoriesError } = await db.from('memories').delete().eq('user_id', userId)
    if (memoriesError) throw memoriesError

    // 4. Delete user profile
    const { error: profileError } = await db.from('user_profiles').delete().eq('id', userId)
    if (profileError) throw profileError

    // 5. Delete the auth user (removes login credentials)
    const { error: authError } = await db.auth.admin.deleteUser(userId)
    if (authError) throw authError

    return NextResponse.json(
      { message: 'Account and all associated data have been permanently deleted.' },
      { status: 200 },
    )
  } catch (err) {
    await captureException(err, { userId, operation: 'gdpr_deletion' })
    return NextResponse.json(
      { error: 'Failed to delete account. Please contact support.' },
      { status: 500 },
    )
  }
}
