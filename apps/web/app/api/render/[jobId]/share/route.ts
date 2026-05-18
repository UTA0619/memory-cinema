/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { nanoid } from 'nanoid'
import * as Sentry from '@sentry/nextjs'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

/**
 * POST /api/render/[jobId]/share
 * Creates a public shareable link for a completed render job.
 * Returns the share token and public share URL.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> },
) {
  const { jobId } = await params

  try {
    // Authenticate caller
    const authHeader = request.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const token = authHeader.slice(7)
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token)

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch the render job
    const { data: job, error: jobError } = await supabase
      .from('render_jobs')
      .select('id, user_id, output_url, thumbnail_url, memory_id, status')
      .eq('id', jobId)
      .single()

    if (jobError || !job) {
      console.error(
        JSON.stringify({ level: 'error', msg: 'render_job_not_found', jobId, userId: user.id }),
      )
      return NextResponse.json({ error: 'Render job not found' }, { status: 404 })
    }

    if (job.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    if (job.status !== 'complete') {
      return NextResponse.json({ error: 'Render job is not complete yet' }, { status: 422 })
    }

    // Fetch memory metadata for the title and tags
    const { data: memory } = await supabase
      .from('memories')
      .select('title, tags')
      .eq('id', job.memory_id)
      .single()

    const memoryTitle = memory?.title ?? 'Memory Cinema'
    const eventTags: string[] = (memory?.tags ?? []).map((t: { value: string }) => t.value)

    // Check if share already exists for this job
    const { data: existing } = await supabase
      .from('render_shares')
      .select('share_token')
      .eq('render_job_id', jobId)
      .maybeSingle()

    if (existing?.share_token) {
      const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL}/share/${existing.share_token}`
      console.log(
        JSON.stringify({
          level: 'info',
          msg: 'share_reused',
          jobId,
          shareToken: existing.share_token,
        }),
      )
      return NextResponse.json({ shareToken: existing.share_token, shareUrl })
    }

    const shareToken = nanoid(12)

    const { error: insertError } = await supabase.from('render_shares').insert({
      render_job_id: jobId,
      user_id: user.id,
      share_token: shareToken,
      video_url: job.output_url,
      thumbnail_url: job.thumbnail_url,
      memory_title: memoryTitle,
      event_tags: eventTags,
    })

    if (insertError) {
      Sentry.captureException(insertError, { extra: { jobId, userId: user.id } })
      console.error(
        JSON.stringify({ level: 'error', msg: 'share_insert_failed', err: insertError.message }),
      )
      return NextResponse.json({ error: 'Failed to create share link' }, { status: 500 })
    }

    const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL}/share/${shareToken}`

    console.log(JSON.stringify({ level: 'info', msg: 'share_created', jobId, shareToken }))

    return NextResponse.json({ shareToken, shareUrl }, { status: 201 })
  } catch (err) {
    Sentry.captureException(err)
    console.error(JSON.stringify({ level: 'error', msg: 'share_unhandled', err: String(err) }))
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
