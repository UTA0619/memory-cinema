/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import * as Sentry from '@sentry/nextjs'

const ROUTE = 'billing/resume'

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
 * POST /api/billing/resume
 *
 * Resumes a paused annual subscription immediately by updating the
 * Stripe subscription schedule to start the active phase now.
 *
 * Returns: { subscriptionId, resumedAt, tier }
 */
export async function POST(request: NextRequest) {
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const db = supabase()

    const { data: sub } = await db
      .from('subscriptions')
      .select(
        'id, stripe_subscription_id, stripe_schedule_id, billing_interval, tier, price_id, status, paused_at, resume_at',
      )
      .eq('user_id', user.id)
      .eq('status', 'paused')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (!sub) {
      return NextResponse.json({ error: 'No paused subscription found' }, { status: 404 })
    }

    if (!sub.stripe_schedule_id) {
      return NextResponse.json(
        { error: 'Cannot resume: no subscription schedule found' },
        { status: 500 },
      )
    }

    const stripeClient = stripe()
    const now = Math.floor(Date.now() / 1000)

    // Update the schedule to skip the pause phase and start active phase immediately
    await stripeClient.subscriptionSchedules.update(sub.stripe_schedule_id, {
      phases: [
        {
          start_date: now,
          items: [{ price: sub.price_id!, quantity: 1 }],
        },
      ],
    })

    const nowIso = new Date().toISOString()

    await db
      .from('subscriptions')
      .update({
        status: 'active',
        paused_at: null,
        resume_at: null,
        updated_at: nowIso,
      })
      .eq('id', sub.id)

    await db
      .from('user_profiles')
      .update({
        subscription_status: 'active',
        updated_at: nowIso,
      })
      .eq('id', user.id)

    log('subscription resumed', {
      userId: user.id,
      subscriptionId: sub.stripe_subscription_id,
      scheduleId: sub.stripe_schedule_id,
      tier: sub.tier,
    })

    return NextResponse.json({
      subscriptionId: sub.stripe_subscription_id,
      scheduleId: sub.stripe_schedule_id,
      tier: sub.tier,
      resumedAt: nowIso,
      message: 'Your subscription has been resumed',
    })
  } catch (err) {
    Sentry.captureException(err, { tags: { route: ROUTE } })
    const message = err instanceof Error ? err.message : 'Failed to resume subscription'
    log('error', { error: message })
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
