/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import * as Sentry from '@sentry/nextjs'

const ROUTE = 'referrals/generate'

const log = (msg: string, data?: Record<string, unknown>) =>
  console.log(JSON.stringify({ ts: new Date().toISOString(), route: ROUTE, msg, ...data }))

function supabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

function stripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2026-04-22.dahlia' })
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

function generateReferralCode(userId: string): string {
  // Short readable code: 8 chars prefix from user ID + 4 random hex chars
  const prefix = userId.replace(/-/g, '').slice(0, 6).toUpperCase()
  const random = Math.floor(Math.random() * 0xffff)
    .toString(16)
    .toUpperCase()
    .padStart(4, '0')
  return `MC-${prefix}-${random}`
}

/**
 * POST /api/referrals/generate
 *
 * Generates a referral code with a Stripe coupon for the authenticated user.
 * Plus/Pro users get a 20% discount; Free users get a 10% one-time discount.
 *
 * Body (optional):
 *   { discountPercent?: number, duration?: 'once' | 'repeating' | 'forever',
 *     durationInMonths?: number, maxRedemptions?: number }
 *
 * Returns: { code, stripeCouponId, discountPercent, shareUrl }
 */
export async function POST(request: NextRequest) {
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = (await request.json().catch(() => ({}))) as {
      discountPercent?: number
      duration?: 'once' | 'repeating' | 'forever'
      durationInMonths?: number
      maxRedemptions?: number
    }

    const db = supabase()

    // Determine discount based on tier
    const { data: profile } = await db
      .from('user_profiles')
      .select('subscription_tier, subscription_status')
      .eq('id', user.id)
      .single()

    const isActivePaidUser =
      (profile?.subscription_tier === 'plus' || profile?.subscription_tier === 'pro') &&
      (profile?.subscription_status === 'active' || profile?.subscription_status === 'trialing')

    // Check if user already has an active referral code
    const { data: existingCode } = await db
      .from('referral_codes')
      .select('id, code, stripe_coupon_id, discount_percent, redemption_count')
      .eq('owner_user_id', user.id)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (existingCode) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
      return NextResponse.json({
        code: existingCode.code,
        stripeCouponId: existingCode.stripe_coupon_id,
        discountPercent: existingCode.discount_percent,
        redemptionCount: existingCode.redemption_count,
        shareUrl: `${appUrl}/signup?ref=${existingCode.code}`,
        alreadyExisted: true,
      })
    }

    const discountPercent = body.discountPercent ?? (isActivePaidUser ? 20 : 10)
    const duration = body.duration ?? 'once'
    const maxRedemptions = body.maxRedemptions ?? (isActivePaidUser ? 20 : 5)

    const stripeClient = stripe()

    // Create Stripe coupon
    const couponParams: Stripe.CouponCreateParams = {
      percent_off: discountPercent,
      duration,
      max_redemptions: maxRedemptions,
      metadata: { supabase_user_id: user.id },
    }

    if (duration === 'repeating' && body.durationInMonths) {
      couponParams.duration_in_months = body.durationInMonths
    }

    const coupon = await stripeClient.coupons.create(couponParams)

    const code = generateReferralCode(user.id)
    const now = new Date().toISOString()

    await db.from('referral_codes').insert({
      owner_user_id: user.id,
      code,
      stripe_coupon_id: coupon.id,
      discount_percent: discountPercent,
      duration,
      duration_in_months: body.durationInMonths ?? null,
      max_redemptions: maxRedemptions,
      redemption_count: 0,
      is_active: true,
      created_at: now,
      updated_at: now,
    })

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
    const shareUrl = `${appUrl}/signup?ref=${code}`

    log('referral code generated', {
      userId: user.id,
      code,
      stripeCouponId: coupon.id,
      discountPercent,
    })

    return NextResponse.json({
      code,
      stripeCouponId: coupon.id,
      discountPercent,
      duration,
      maxRedemptions,
      shareUrl,
      alreadyExisted: false,
    })
  } catch (err) {
    Sentry.captureException(err, { tags: { route: ROUTE } })
    const message = err instanceof Error ? err.message : 'Failed to generate referral code'
    log('error', { error: message })
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
