/* eslint-disable */
/**
 * GET /api/share/[token]/analytics
 * Auth required — owner of the share only.
 * Returns { views, avgWatchSeconds, kFactor }.
 *
 * kFactor = (new sign-ups attributed to this share) / views
 * A kFactor > 1.0 indicates viral growth.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params

  try {
    // ── Auth ────────────────────────────────────────────────────────────────
    const authHeader = request.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(authHeader.slice(7))

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // ── Verify ownership ───────────────────────────────────────────────────
    const { data: share, error: shareError } = await supabase
      .from('render_shares')
      .select('id, user_id, view_count, created_at')
      .eq('share_token', token)
      .maybeSingle()

    if (shareError || !share) {
      return NextResponse.json({ error: 'Share not found' }, { status: 404 })
    }

    if (share.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const views = share.view_count ?? 0

    // ── Avg watch duration ─────────────────────────────────────────────────
    const { data: watchData } = await supabase
      .from('share_views')
      .select('watch_duration_seconds')
      .eq('share_token', token)
      .not('watch_duration_seconds', 'is', null)

    const durations = (watchData ?? [])
      .map((r: { watch_duration_seconds: number | null }) => r.watch_duration_seconds)
      .filter((d): d is number => d !== null)

    const avgWatchSeconds =
      durations.length > 0 ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0

    // ── k-Factor: sign-ups attributed to this share ────────────────────────
    // Count new users whose sign-up referrer matches this share token
    const { count: signUps } = await supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('referral_token', token)

    const kFactor = views > 0 ? Number(((signUps ?? 0) / views).toFixed(4)) : 0

    console.log(
      JSON.stringify({
        level: 'info',
        msg: 'share_analytics_fetched',
        token,
        views,
        avgWatchSeconds,
        kFactor,
      }),
    )

    return NextResponse.json({
      views,
      avgWatchSeconds,
      kFactor,
      signUpsAttributed: signUps ?? 0,
      createdAt: share.created_at,
    })
  } catch (err) {
    Sentry.captureException(err, { extra: { token } })
    console.error(
      JSON.stringify({ level: 'error', msg: 'share_analytics_error', err: String(err) }),
    )
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
