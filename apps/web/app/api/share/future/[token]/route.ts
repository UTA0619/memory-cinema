import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

const log = (msg: string, data?: Record<string, unknown>) =>
  console.log(
    JSON.stringify({ ts: new Date().toISOString(), route: 'share/future/[token]', msg, ...data }),
  )

function supabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

/**
 * GET /api/share/future/[token]
 *
 * Public (unauthenticated) endpoint that resolves a share token into the
 * data needed by the countdown/reveal page.
 *
 * Returns:
 *   { title, revealDate, videoUrl, creatorName, isRevealed }
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params

  try {
    const db = supabase()

    // Look up share record
    const { data: share } = await db
      .from('future_memory_shares')
      .select('future_memory_id, expires_at')
      .eq('share_token', token)
      .single()

    if (!share) {
      return NextResponse.json({ error: 'Share link not found' }, { status: 404 })
    }

    // Honour expiry
    if (share.expires_at && new Date(share.expires_at) < new Date()) {
      return NextResponse.json({ error: 'Share link has expired' }, { status: 410 })
    }

    // Fetch the future memory + owner display name
    const { data: memory } = await db
      .from('future_memories')
      .select(
        'id, title, reveal_date, target_date, video_url, user_id, profiles(display_name)',
      )
      .eq('id', share.future_memory_id)
      .single()

    if (!memory) {
      return NextResponse.json({ error: 'Memory not found' }, { status: 404 })
    }

    const revealDate: string | null = memory.reveal_date ?? memory.target_date ?? null
    const isRevealed = revealDate ? new Date(revealDate) <= new Date() : true

    // Only expose video URL once revealed
    const videoUrl: string | null = isRevealed ? (memory.video_url ?? null) : null

    const creatorName =
      (memory.profiles as { display_name?: string } | null)?.display_name ?? null

    log('share resolved', { token, futureMemoryId: memory.id, isRevealed })

    return NextResponse.json({
      title: memory.title,
      revealDate,
      videoUrl,
      creatorName,
      isRevealed,
    })
  } catch (err) {
    Sentry.captureException(err, { tags: { token } })
    const message = err instanceof Error ? err.message : 'Failed to load share'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
