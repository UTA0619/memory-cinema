/* eslint-disable */
/**
 * POST /api/share/[token]/view
 * Public endpoint — no auth required.
 * Records a view event: increments view_count on render_shares,
 * and inserts a row in share_views with watch_duration.
 *
 * Body: { watchDurationSeconds?: number }
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

export const runtime = 'nodejs'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params

  try {
    let watchDurationSeconds: number | null = null
    try {
      const body = await request.json()
      if (typeof body.watchDurationSeconds === 'number') {
        watchDurationSeconds = Math.max(0, Math.floor(body.watchDurationSeconds))
      }
    } catch {
      // body is optional — ignore parse errors
    }

    // Look up the share
    const { data: share, error: shareError } = await supabase
      .from('render_shares')
      .select('id, expires_at')
      .eq('share_token', token)
      .maybeSingle()

    if (shareError || !share) {
      return NextResponse.json({ error: 'Share not found' }, { status: 404 })
    }

    if (share.expires_at && new Date(share.expires_at) < new Date()) {
      return NextResponse.json({ error: 'Share has expired' }, { status: 410 })
    }

    // Increment view_count atomically via RPC
    const { error: rpcError } = await supabase.rpc('increment_share_view_count', {
      p_share_token: token,
    })

    if (rpcError) {
      // Fallback: direct UPDATE if RPC not deployed yet
      await supabase
        .from('render_shares')
        .update({ view_count: supabase.rpc('view_count + 1' as never) })
        .eq('share_token', token)
    }

    // Record detailed view in share_views table
    const { error: viewError } = await supabase.from('share_views').insert({
      share_token: token,
      watch_duration_seconds: watchDurationSeconds,
      viewer_ip_hash: null, // hash of IP could be stored for deduplication
      viewed_at: new Date().toISOString(),
    })

    if (viewError) {
      // share_views may not exist yet — log but don't fail
      console.warn(
        JSON.stringify({
          level: 'warn',
          msg: 'share_view_insert_failed',
          token,
          err: viewError.message,
        }),
      )
    }

    console.log(
      JSON.stringify({
        level: 'info',
        msg: 'share_view_recorded',
        token,
        watchDurationSeconds,
      }),
    )

    return NextResponse.json({ ok: true })
  } catch (err) {
    Sentry.captureException(err, { extra: { token } })
    console.error(JSON.stringify({ level: 'error', msg: 'share_view_error', err: String(err) }))
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
