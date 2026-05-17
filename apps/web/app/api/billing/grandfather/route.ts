import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import * as Sentry from '@sentry/nextjs'

const ROUTE = 'billing/grandfather'

const log = (msg: string, data?: Record<string, unknown>) =>
  console.log(
    JSON.stringify({ ts: new Date().toISOString(), route: ROUTE, msg, ...data }),
  )

function supabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

function stripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' })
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

async function requireAdmin(userId: string): Promise<boolean> {
  const db = supabase()
  const { data } = await db
    .from('user_profiles')
    .select('is_admin')
    .eq('id', userId)
    .single()
  return data?.is_admin === true
}

/**
 * POST /api/billing/grandfather
 *
 * Admin-only. Locks a user's subscription to their current price ID,
 * preventing automated price migration scripts from changing it.
 *
 * Body: { userId: string, reason?: string }
 *
 * Returns: { subscription }
 */
export async function POST(request: NextRequest) {
  const adminUser = await authenticate(request)
  if (!adminUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const isAdmin = await requireAdmin(adminUser.id)
  if (!isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = (await request.json()) as { userId?: string; reason?: string }
    const { userId, reason = 'manual_grandfather' } = body

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    const db = supabase()

    const { data: sub } = await db
      .from('subscriptions')
      .select('id, stripe_subscription_id, price_id, tier, locked_price_id')
      .eq('user_id', userId)
      .in('status', ['active', 'trialing'])
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (!sub) {
      return NextResponse.json({ error: 'No active subscription found for user' }, { status: 404 })
    }

    if (sub.locked_price_id) {
      return NextResponse.json(
        { error: 'Subscription is already grandfathered', lockedPriceId: sub.locked_price_id },
        { status: 409 },
      )
    }

    const currentPriceId = sub.price_id
    if (!currentPriceId) {
      return NextResponse.json({ error: 'No price_id on subscription' }, { status: 500 })
    }

    const now = new Date().toISOString()

    const { error: updateError } = await db
      .from('subscriptions')
      .update({
        locked_price_id: currentPriceId,
        grandfathered_at: now,
        grandfathered_reason: reason,
        updated_at: now,
      })
      .eq('id', sub.id)

    if (updateError) throw updateError

    log('subscription grandfathered', {
      adminId: adminUser.id,
      targetUserId: userId,
      subscriptionId: sub.id,
      lockedPriceId: currentPriceId,
      reason,
    })

    return NextResponse.json({
      subscription: {
        id: sub.id,
        tier: sub.tier,
        lockedPriceId: currentPriceId,
        grandfatheredAt: now,
        reason,
      },
    })
  } catch (err) {
    Sentry.captureException(err, { tags: { route: ROUTE } })
    const message = err instanceof Error ? err.message : 'Failed to grandfather subscription'
    log('error', { error: message })
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

/**
 * GET /api/billing/grandfather/check
 *
 * Utility used by price migration scripts to check whether a subscription
 * is grandfathered before attempting a price update.
 *
 * Query: ?subscriptionId=sub_xxx
 *
 * Returns: { isGrandfathered, lockedPriceId }
 */
export async function GET(request: NextRequest) {
  const adminUser = await authenticate(request)
  if (!adminUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const isAdmin = await requireAdmin(adminUser.id)
  if (!isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const subscriptionId = request.nextUrl.searchParams.get('subscriptionId')
  if (!subscriptionId) {
    return NextResponse.json({ error: 'subscriptionId query param required' }, { status: 400 })
  }

  try {
    const db = supabase()
    const { data: sub } = await db
      .from('subscriptions')
      .select('locked_price_id, grandfathered_at, grandfathered_reason')
      .eq('stripe_subscription_id', subscriptionId)
      .single()

    if (!sub) {
      return NextResponse.json({ error: 'Subscription not found' }, { status: 404 })
    }

    return NextResponse.json({
      isGrandfathered: sub.locked_price_id !== null,
      lockedPriceId: sub.locked_price_id,
      grandfatheredAt: sub.grandfathered_at,
      reason: sub.grandfathered_reason,
    })
  } catch (err) {
    Sentry.captureException(err, { tags: { route: ROUTE } })
    const message = err instanceof Error ? err.message : 'Failed to check grandfather status'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
