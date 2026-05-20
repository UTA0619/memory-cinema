/* eslint-disable */
/**
 * POST /api/referrals/convert
 * Records a referral conversion: validates that the referred user has upgraded,
 * creates a Stripe coupon for 1 free month for the referrer, and inserts a
 * referral_conversion row.
 *
 * Body: { referrerId: string, referredUserId: string }
 * Auth required (service or admin token).
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import * as Sentry from '@sentry/nextjs'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-04-22.dahlia',
})

export async function POST(request: NextRequest) {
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

    // ── Parse body ────────────────────────────────────────────────────────────
    const body = (await request.json()) as { referrerId?: string; referredUserId?: string }
    const { referrerId, referredUserId } = body

    if (!referrerId || !referredUserId) {
      return NextResponse.json(
        { error: 'referrerId and referredUserId are required' },
        { status: 422 },
      )
    }

    // ── Verify referred user has an active paid subscription ─────────────────
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('id, tier, status')
      .eq('user_id', referredUserId)
      .in('status', ['active', 'trialing'])
      .not('tier', 'eq', 'free')
      .maybeSingle()

    if (!subscription) {
      return NextResponse.json(
        { error: 'Referred user has not upgraded to a paid plan' },
        { status: 422 },
      )
    }

    // ── Check for duplicate conversion ────────────────────────────────────────
    const { data: existing } = await supabase
      .from('referral_conversions')
      .select('id')
      .eq('referred_user_id', referredUserId)
      .maybeSingle()

    if (existing) {
      return NextResponse.json(
        { error: 'Referral already converted for this user' },
        { status: 409 },
      )
    }

    // ── Look up referrer's Stripe customer ID ─────────────────────────────────
    const { data: referrerProfile } = await supabase
      .from('profiles')
      .select('stripe_customer_id')
      .eq('id', referrerId)
      .single()

    if (!referrerProfile?.stripe_customer_id) {
      return NextResponse.json({ error: 'Referrer has no Stripe customer' }, { status: 422 })
    }

    // ── Create Stripe coupon for 1 free month ─────────────────────────────────
    const coupon = await stripe.coupons.create({
      duration: 'once',
      percent_off: 100,
      max_redemptions: 1,
      metadata: {
        type: 'referral_reward',
        referrer_id: referrerId,
        referred_user_id: referredUserId,
      },
    })

    // Apply coupon to referrer's subscription
    const { data: referrerSubscription } = await supabase
      .from('subscriptions')
      .select('stripe_subscription_id')
      .eq('user_id', referrerId)
      .eq('status', 'active')
      .maybeSingle()

    if (referrerSubscription?.stripe_subscription_id) {
      await stripe.subscriptions.update(referrerSubscription.stripe_subscription_id, {
        discounts: [{ coupon: coupon.id }],
      })
    }

    // ── Record conversion ─────────────────────────────────────────────────────
    const { error: insertError } = await supabase.from('referral_conversions').insert({
      referrer_id: referrerId,
      referred_user_id: referredUserId,
      stripe_coupon_id: coupon.id,
    })

    if (insertError) {
      Sentry.captureException(insertError, { extra: { referrerId, referredUserId } })
      return NextResponse.json({ error: 'Failed to record conversion' }, { status: 500 })
    }

    console.log(
      JSON.stringify({
        level: 'info',
        msg: 'referral_converted',
        referrerId,
        referredUserId,
        couponId: coupon.id,
      }),
    )

    return NextResponse.json({ success: true, couponId: coupon.id }, { status: 201 })
  } catch (err) {
    Sentry.captureException(err)
    console.error(
      JSON.stringify({ level: 'error', msg: 'referral_convert_failed', err: String(err) }),
    )
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
