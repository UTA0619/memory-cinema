/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'
import type { AspectRatio } from '../../../../../../../../../services/render-worker/src/aspect-ratio'

export const maxDuration = 300

function supabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

async function authenticate(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) return null
  const db = supabase()
  const {
    data: { user },
    error,
  } = await db.auth.getUser(authHeader.replace('Bearer ', ''))
  if (error || !user) return null
  return user
}

/**
 * POST /api/render/[jobId]/export
 *
 * Generates social-media aspect ratio exports from a completed render.
 * The base 16:9 render must be in `completed` status before calling this.
 *
 * Body: { ratios: Array<'16:9' | '9:16' | '1:1'> }
 *
 * Returns: { exports: Array<{ ratio, url }> }
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> },
) {
  const { jobId } = await params
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: { ratios?: AspectRatio[] }
  try {
    body = (await request.json()) as { ratios?: AspectRatio[] }
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const validRatios: AspectRatio[] = ['16:9', '9:16', '1:1']
  const requestedRatios = body.ratios ?? validRatios

  for (const r of requestedRatios) {
    if (!validRatios.includes(r)) {
      return NextResponse.json(
        { error: `Invalid ratio "${r}". Must be one of: ${validRatios.join(', ')}` },
        { status: 400 },
      )
    }
  }

  try {
    const db = supabase()

    // Fetch the job and verify ownership + completed status
    const { data: job } = await db
      .from('render_jobs')
      .select('id, status, output_url')
      .eq('id', jobId)
      .eq('user_id', user.id)
      .single()

    if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 })
    if (job.status !== 'completed') {
      return NextResponse.json(
        { error: 'Exports can only be generated from completed render jobs' },
        { status: 409 },
      )
    }
    if (!job.output_url) {
      return NextResponse.json({ error: 'Job has no output URL' }, { status: 409 })
    }

    // Download source render from R2, reframe, re-upload
    const { start } = await import('workflow/api')
    const { exportWorkflow } = await import('../../../../../workflows/export')
    const run = await start(exportWorkflow, [jobId, job.output_url, requestedRatios])

    return NextResponse.json({ jobId, runId: run.runId, ratios: requestedRatios }, { status: 202 })
  } catch (err) {
    Sentry.captureException(err, { tags: { jobId } })
    const message = err instanceof Error ? err.message : 'Failed to start export workflow'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
