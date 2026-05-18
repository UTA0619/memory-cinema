/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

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

// ------------------------------------------------------------------
// GET /api/render/[jobId]
// Fetch a single render job by ID
// ------------------------------------------------------------------

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> },
) {
  const { jobId } = await params
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { data, error } = await supabase()
      .from('render_jobs')
      .select('*')
      .eq('id', jobId)
      .eq('user_id', user.id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Job not found' }, { status: 404 })
      }
      throw error
    }

    return NextResponse.json({ job: data })
  } catch (err) {
    Sentry.captureException(err, { tags: { jobId } })
    return NextResponse.json({ error: 'Failed to fetch render job' }, { status: 500 })
  }
}

// ------------------------------------------------------------------
// PATCH /api/render/[jobId]
// Update a render job (user-facing fields only: style, aspect_ratio)
// Status/progress fields are managed by the workflow, not the client.
// ------------------------------------------------------------------

interface PatchRenderJobBody {
  style?: string
  aspectRatio?: '16:9' | '9:16' | '1:1'
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> },
) {
  const { jobId } = await params
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: PatchRenderJobBody
  try {
    body = (await request.json()) as PatchRenderJobBody
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (body.style !== undefined) updates.style = body.style
  if (body.aspectRatio !== undefined) {
    const valid = ['16:9', '9:16', '1:1']
    if (!valid.includes(body.aspectRatio)) {
      return NextResponse.json(
        { error: `aspectRatio must be one of: ${valid.join(', ')}` },
        { status: 400 },
      )
    }
    updates.aspect_ratio = body.aspectRatio
  }

  if (Object.keys(updates).length === 1) {
    return NextResponse.json({ error: 'No updatable fields provided' }, { status: 400 })
  }

  try {
    const db = supabase()

    // Ensure the job is in a state that allows editing (not actively processing)
    const { data: existing } = await db
      .from('render_jobs')
      .select('status')
      .eq('id', jobId)
      .eq('user_id', user.id)
      .single()

    if (!existing) return NextResponse.json({ error: 'Job not found' }, { status: 404 })
    if (existing.status === 'processing') {
      return NextResponse.json(
        { error: 'Cannot modify a job that is currently processing' },
        { status: 409 },
      )
    }

    const { data, error } = await db
      .from('render_jobs')
      .update(updates)
      .eq('id', jobId)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ job: data })
  } catch (err) {
    Sentry.captureException(err, { tags: { jobId } })
    return NextResponse.json({ error: 'Failed to update render job' }, { status: 500 })
  }
}

// ------------------------------------------------------------------
// DELETE /api/render/[jobId]
// Cancel or delete a render job.
// If the job is processing, it marks it as cancelled (the workflow will
// detect this on its next progress update and stop).
// If the job is terminal (completed/failed/cancelled), it deletes the row.
// ------------------------------------------------------------------

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> },
) {
  const { jobId } = await params
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const db = supabase()
    const { data: existing } = await db
      .from('render_jobs')
      .select('status')
      .eq('id', jobId)
      .eq('user_id', user.id)
      .single()

    if (!existing) return NextResponse.json({ error: 'Job not found' }, { status: 404 })

    if (existing.status === 'processing' || existing.status === 'pending') {
      // Soft-cancel: workflow polls status and will abort on next step
      const { error } = await db
        .from('render_jobs')
        .update({ status: 'cancelled', updated_at: new Date().toISOString() })
        .eq('id', jobId)
        .eq('user_id', user.id)

      if (error) throw error
      return NextResponse.json({ message: 'Job cancellation requested' }, { status: 200 })
    }

    // Terminal state — hard delete
    const { error } = await db.from('render_jobs').delete().eq('id', jobId).eq('user_id', user.id)

    if (error) throw error
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    Sentry.captureException(err, { tags: { jobId } })
    return NextResponse.json({ error: 'Failed to delete render job' }, { status: 500 })
  }
}
