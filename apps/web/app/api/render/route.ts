/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

function supabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

// ------------------------------------------------------------------
// GET /api/render
// List render jobs for the authenticated user
// Query params: limit (default 20, max 100), cursor (id for pagination),
//               status (filter by status)
// ------------------------------------------------------------------

export async function GET(request: NextRequest) {
  const sp = await Promise.resolve(new URL(request.url).searchParams)
  const limit = Math.min(Number(sp.get('limit') ?? '20'), 100)
  const cursor = sp.get('cursor')
  const status = sp.get('status')
  const memoryId = sp.get('memory_id')

  // Auth: validate JWT from Authorization header
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = supabase()
  const {
    data: { user },
    error: authError,
  } = await db.auth.getUser(authHeader.replace('Bearer ', ''))
  if (authError || !user) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
  }

  try {
    let query = db
      .from('render_jobs')
      .select(
        'id, memory_id, format, style, aspect_ratio, status, progress, current_step, output_url, preview_url, thumbnail_url, created_at, updated_at',
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (cursor) query = query.lt('created_at', cursor)
    if (status) query = query.eq('status', status)
    if (memoryId) query = query.eq('memory_id', memoryId)

    const { data, error } = await query

    if (error) throw error

    const nextCursor = data && data.length === limit ? data[data.length - 1].created_at : null
    return NextResponse.json({ jobs: data ?? [], nextCursor })
  } catch (err) {
    Sentry.captureException(err)
    return NextResponse.json({ error: 'Failed to list render jobs' }, { status: 500 })
  }
}

// ------------------------------------------------------------------
// POST /api/render
// Create a new render job and enqueue the workflow
// ------------------------------------------------------------------

interface CreateRenderJobBody {
  memoryId: string
  format?: 'trailer' | 'documentary'
  style?: string
  aspectRatio?: '16:9' | '9:16' | '1:1'
}

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = supabase()
  const {
    data: { user },
    error: authError,
  } = await db.auth.getUser(authHeader.replace('Bearer ', ''))
  if (authError || !user) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
  }

  let body: CreateRenderJobBody
  try {
    body = (await request.json()) as CreateRenderJobBody
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { memoryId, format = 'trailer', style = 'vintage', aspectRatio = '16:9' } = body

  if (!memoryId || typeof memoryId !== 'string') {
    return NextResponse.json({ error: 'memoryId is required' }, { status: 400 })
  }

  const validFormats = ['trailer', 'documentary']
  if (!validFormats.includes(format)) {
    return NextResponse.json(
      { error: `format must be one of: ${validFormats.join(', ')}` },
      { status: 400 },
    )
  }

  const validAspectRatios = ['16:9', '9:16', '1:1']
  if (!validAspectRatios.includes(aspectRatio)) {
    return NextResponse.json(
      { error: `aspectRatio must be one of: ${validAspectRatios.join(', ')}` },
      { status: 400 },
    )
  }

  try {
    // Insert job row
    const { data: job, error: insertError } = await db
      .from('render_jobs')
      .insert({
        user_id: user.id,
        memory_id: memoryId,
        format,
        style,
        aspect_ratio: aspectRatio,
        status: 'pending',
        progress: 0,
        current_step: 'Queued',
      })
      .select('id')
      .single()

    if (insertError || !job) throw insertError ?? new Error('Insert returned no job')

    // Enqueue the workflow
    const { start } = await import('workflow/api')
    const { renderWorkflow } = await import('../../../workflows/render')
    const run = await start(renderWorkflow, [job.id])

    // Patch the job row with the workflow runId
    await db
      .from('render_jobs')
      .update({
        workflow_run_id: run.runId,
        status: 'processing',
        updated_at: new Date().toISOString(),
      })
      .eq('id', job.id)

    return NextResponse.json({ jobId: job.id, runId: run.runId }, { status: 202 })
  } catch (err) {
    Sentry.captureException(err)
    const message = err instanceof Error ? err.message : 'Failed to create render job'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
