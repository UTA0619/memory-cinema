/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import * as Sentry from '@sentry/nextjs'

const ROUTE = 'billing/apply-promo'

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

/**
 * POST /api/billing/apply-promo
 *
 * Applies a promo code (referral code or Stripe promotion code) to the
 * user's active subscription.
 *
 * Body: { code: string }
 *
 * Accepts both our internal referral codes (MC-XXXXXX-XXXX) and Stripe
 * promotion codes. For referral codes, also records the redemption and
 * increments the referrer's redemption_count.
 *
 * Returns: { applied, discountPercent, couponId }
 */
export async function POST(request: NextRequest) {
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = (await request.json()) as { code?: string }
    const { code } = body

    if (!code || typeof code !== 'string' || code.trim().length === 0) {
      return NextResponse.json({ error: 'code is required' }, { status: 400 })
    }

    const db = supabase()
    const stripeClient = stripe()
    const normalizedCode = code.trim().toUpperCase()
    let stripeCouponId: string | null = null
    let discountPercent: number | null = null
    let referralCodeRow: { id: string; owner_user_id: string; discount_percent: number } | null =
      null

    // Check if it's an internal referral code
    if (normalizedCode.startsWith('MC-')) {
      const { data: refCode } = await db
        .from('referral_codes')
        .select(
          'id, owner_user_id, stripe_coupon_id, discount_percent, max_redemptions, redemption_count, is_active, expires_at',
        )
        .eq('code', normalizedCode)
        .single()

      if (!refCode || !refCode.is_active) {
        return NextResponse.json({ error: 'Invalid or expired promo code' }, { status: 400 })
      }

      // Prevent self-referral
      if (refCode.owner_user_id === user.id) {
        return NextResponse.json(
          { error: 'You cannot use your own referral code' },
          { status: 400 },
        )
      }

      // Check expiry
      if (refCode.expires_at && new Date(refCode.expires_at) < new Date()) {
        return NextResponse.json({ error: 'This promo code has expired' }, { status: 400 })
      }

      // Check max redemptions
      if (refCode.max_redemptions !== null && refCode.redemption_count >= refCode.max_redemptions) {
        return NextResponse.json(
          { error: 'This promo code has reached its redemption limit' },
          { status: 400 },
        )
      }

      // Check this user hasn't already redeemed this code
      const { data: existingRedemption } = await db
        .from('referral_redemptions')
        .select('id')
        .eq('referral_code_id', refCode.id)
        .eq('referred_user_id', user.id)
        .single()

      if (existingRedemption) {
        return NextResponse.json({ error: 'You have already redeemed this code' }, { status: 409 })
      }

      stripeCouponId = refCode.stripe_coupon_id
      discountPercent = refCode.discount_percent
      referralCodeRow = {
        id: refCode.id,
        owner_user_id: refCode.owner_user_id,
        discount_percent: refCode.discount_percent,
      }
    } else {
      // Try Stripe promotion code lookup
      const promoCodes = await stripeClient.promotionCodes.list({
        code: normalizedCode,
        active: true,
        limit: 1,
      })

      if (!promoCodes.data.length) {
        return NextResponse.json({ error: 'Invalid or expired promo code' }, { status: 400 })
      }

      const promoCode = promoCodes.data[0]
      // In Stripe API 2026-04-22, coupon is nested under restrictions; retrieve by ID
      const promoAny = promoCode as unknown as { coupon?: { id?: string } | string }
      const couponRef = promoAny.coupon
      const couponId = typeof couponRef === 'string' ? couponRef : (couponRef?.id ?? '')
      stripeCouponId = couponId
      const couponObj = couponId ? await stripeClient.coupons.retrieve(couponId) : null
      discountPercent = couponObj?.percent_off ?? null
    }

    // Load user's active subscription
    const { data: sub } = await db
      .from('subscriptions')
      .select('stripe_subscription_id')
      .eq('user_id', user.id)
      .in('status', ['active', 'trialing'])
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (!sub?.stripe_subscription_id) {
      return NextResponse.json({ error: 'No active subscription found' }, { status: 404 })
    }

    // Apply coupon to Stripe subscription (API 2026: use discounts array)
    await stripeClient.subscriptions.update(sub.stripe_subscription_id, {
      discounts: stripeCouponId ? [{ coupon: stripeCouponId }] : [],
    } as Parameters<typeof stripeClient.subscriptions.update>[1])

    // If referral code, record redemption and bump counter
    if (referralCodeRow) {
      const now = new Date().toISOString()

      await db.from('referral_redemptions').insert({
        referral_code_id: referralCodeRow.id,
        referrer_user_id: referralCodeRow.owner_user_id,
        referred_user_id: user.id,
        stripe_coupon_id: stripeCouponId,
        redeemed_at: now,
      })

      await db
        .from('referral_codes')
        .update({
          redemption_count: db.rpc('increment', { x: 1 }) as unknown as number,
          updated_at: now,
        })
        .eq('id', referralCodeRow.id)
    }

    log('promo code applied', {
      userId: user.id,
      code: normalizedCode,
      stripeCouponId,
      discountPercent,
      subscriptionId: sub.stripe_subscription_id,
    })

    return NextResponse.json({
      applied: true,
      couponId: stripeCouponId,
      discountPercent,
      subscriptionId: sub.stripe_subscription_id,
    })
  } catch (err) {
    Sentry.captureException(err, { tags: { route: ROUTE } })
    const message = err instanceof Error ? err.message : 'Failed to apply promo code'
    log('error', { error: message })
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
