/* eslint-disable */
/**
 * GET /api/referrals/stats
 * Returns referral conversion stats for the authenticated user.
 * Response: { conversions: number, earnedMonths: number }
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

export async function GET(request: NextRequest) {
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

    // ── Fetch conversions ────────────────────────────────────────────────────
    const { data: conversions, error } = await supabase
      .from('referral_conversions')
      .select('id, converted_at, stripe_coupon_id')
      .eq('referrer_id', user.id)
      .order('converted_at', { ascending: false })

    if (error) {
      Sentry.captureException(error, { extra: { userId: user.id } })
      console.error(
        JSON.stringify({ level: 'error', msg: 'referral_stats_failed', err: error.message }),
      )
      return NextResponse.json({ error: 'Failed to fetch referral stats' }, { status: 500 })
    }

    const count = conversions?.length ?? 0
    // Each successful conversion earns the referrer 1 free month
    const earnedMonths = count

    console.log(
      JSON.stringify({
        level: 'info',
        msg: 'referral_stats_fetched',
        userId: user.id,
        conversions: count,
      }),
    )

    return NextResponse.json({
      conversions: count,
      earnedMonths,
      history: conversions?.map((c) => ({
        id: c.id,
        convertedAt: c.converted_at,
        couponId: c.stripe_coupon_id,
      })),
    })
  } catch (err) {
    Sentry.captureException(err)
    console.error(JSON.stringify({ level: 'error', msg: 'referral_stats_error', err: String(err) }))
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
