/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

/**
 * GET /api/share/[token]
 * Public endpoint — no auth required.
 * Returns video metadata for a shared render.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params

  try {
    const { data: share, error } = await supabase
      .from('render_shares')
      .select(
        'share_token, render_job_id, video_url, thumbnail_url, memory_title, event_tags, expires_at, created_at',
      )
      .eq('share_token', token)
      .maybeSingle()

    if (error) {
      Sentry.captureException(error, { extra: { token } })
      console.error(
        JSON.stringify({ level: 'error', msg: 'share_lookup_error', err: error.message }),
      )
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }

    if (!share) {
      return NextResponse.json({ error: 'Share not found' }, { status: 404 })
    }

    if (share.expires_at && new Date(share.expires_at) < new Date()) {
      return NextResponse.json({ error: 'Share link has expired' }, { status: 410 })
    }

    console.log(JSON.stringify({ level: 'info', msg: 'share_fetched', token }))

    return NextResponse.json(
      {
        shareToken: share.share_token,
        renderJobId: share.render_job_id,
        videoUrl: share.video_url,
        thumbnailUrl: share.thumbnail_url,
        memoryTitle: share.memory_title,
        eventTags: share.event_tags,
        expiresAt: share.expires_at,
        createdAt: share.created_at,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      },
    )
  } catch (err) {
    Sentry.captureException(err)
    console.error(JSON.stringify({ level: 'error', msg: 'share_get_unhandled', err: String(err) }))
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
