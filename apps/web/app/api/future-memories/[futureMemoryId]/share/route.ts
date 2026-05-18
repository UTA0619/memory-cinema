/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'
import { randomBytes } from 'crypto'

const log = (msg: string, data?: Record<string, unknown>) =>
  console.log(
    JSON.stringify({ ts: new Date().toISOString(), route: 'future-memories/share', msg, ...data }),
  )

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
 * POST /api/future-memories/[futureMemoryId]/share
 *
 * Creates (or refreshes) a public share token for a future memory capsule.
 * The public share page shows a countdown until reveal_date; once reveal_date
 * has passed it shows the video instead.
 *
 * Body: { expiresInDays?: number }  (default: never expires)
 *
 * Returns: { shareToken, shareUrl, revealDate }
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ futureMemoryId: string }> },
) {
  const { futureMemoryId } = await params
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const db = supabase()
    const body = (await request.json().catch(() => ({}))) as { expiresInDays?: number }

    const { data: memory } = await db
      .from('future_memories')
      .select('id, title, target_date, reveal_date, video_url')
      .eq('id', futureMemoryId)
      .eq('user_id', user.id)
      .single()

    if (!memory) return NextResponse.json({ error: 'Future memory not found' }, { status: 404 })

    const shareToken = randomBytes(24).toString('hex')
    const expiresAt = body.expiresInDays
      ? new Date(Date.now() + body.expiresInDays * 86_400_000).toISOString()
      : null

    // Upsert share token — one token per future memory
    await db.from('future_memory_shares').upsert(
      {
        future_memory_id: futureMemoryId,
        user_id: user.id,
        share_token: shareToken,
        expires_at: expiresAt,
        created_at: new Date().toISOString(),
      },
      { onConflict: 'future_memory_id' },
    )

    const origin = request.headers.get('origin') ?? process.env.NEXT_PUBLIC_APP_URL ?? ''
    const shareUrl = `${origin}/share/future/${shareToken}`

    log('share token created', { futureMemoryId, shareToken, expiresAt })

    return NextResponse.json({
      shareToken,
      shareUrl,
      revealDate: memory.reveal_date ?? memory.target_date,
    })
  } catch (err) {
    Sentry.captureException(err, { tags: { futureMemoryId } })
    const message = err instanceof Error ? err.message : 'Failed to create share link'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

/**
 * DELETE /api/future-memories/[futureMemoryId]/share
 *
 * Revokes the existing share token for a future memory capsule.
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ futureMemoryId: string }> },
) {
  const { futureMemoryId } = await params
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const db = supabase()
    await db
      .from('future_memory_shares')
      .delete()
      .eq('future_memory_id', futureMemoryId)
      .eq('user_id', user.id)

    log('share token revoked', { futureMemoryId })
    return NextResponse.json({ revoked: true })
  } catch (err) {
    Sentry.captureException(err, { tags: { futureMemoryId } })
    const message = err instanceof Error ? err.message : 'Failed to revoke share link'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
