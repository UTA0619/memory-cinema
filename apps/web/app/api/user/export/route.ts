/* eslint-disable */
/**
 * GET /api/user/export
 *
 * GDPR Article 20 – Right to Data Portability.
 * Collects all personal data belonging to the authenticated user and returns
 * it as a downloadable JSON file.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

function serviceClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

export async function GET(request: NextRequest) {
  const userId = request.headers.get('x-user-id')
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = serviceClient()

  // Collect all data in parallel
  const [profileResult, memoriesResult, renderJobsResult, renderSharesResult] = await Promise.all([
    db.from('user_profiles').select('*').eq('id', userId).single(),
    db.from('memories').select('*').eq('user_id', userId),
    db.from('render_jobs').select('*').eq('user_id', userId),
    db
      .from('render_shares')
      .select('render_shares.*')
      .eq('render_jobs.user_id', userId)
      .leftJoin('render_jobs', 'render_shares.render_job_id', 'render_jobs.id'),
  ])

  const exportData = {
    exportedAt: new Date().toISOString(),
    userId,
    profile: profileResult.data ?? null,
    memories: memoriesResult.data ?? [],
    renderJobs: renderJobsResult.data ?? [],
    renderShares: renderSharesResult.data ?? [],
  }

  const json = JSON.stringify(exportData, null, 2)

  return new NextResponse(json, {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="memory-cinema-export-${userId}.json"`,
      'Cache-Control': 'no-store',
    },
  })
}
