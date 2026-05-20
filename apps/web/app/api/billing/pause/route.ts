/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import * as Sentry from '@sentry/nextjs'

const ROUTE = 'billing/pause'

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
 * POST /api/billing/pause
 *
 * Pauses a subscription using Stripe subscription schedules.
 * Only available for annual plan subscribers.
 *
 * Body: { resumeAt?: string }  // ISO date string, default: 3 months from now
 *
 * Returns: { scheduleId, pausedAt, resumeAt }
 */
export async function POST(request: NextRequest) {
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = (await request.json().catch(() => ({}))) as { resumeAt?: string }

    const db = supabase()

    const { data: sub } = await db
      .from('subscriptions')
      .select(
        'id, stripe_subscription_id, stripe_schedule_id, billing_interval, tier, price_id, status, paused_at',
      )
      .eq('user_id', user.id)
      .in('status', ['active', 'trialing'])
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (!sub) {
      return NextResponse.json({ error: 'No active subscription found' }, { status: 404 })
    }

    if (sub.billing_interval !== 'year') {
      return NextResponse.json(
        { error: 'Pause is only available for annual plan subscribers' },
        { status: 400 },
      )
    }

    if (sub.paused_at) {
      return NextResponse.json({ error: 'Subscription is already paused' }, { status: 409 })
    }

    const stripeClient = stripe()

    // Calculate resume date — default 3 months from today, max 6 months
    const defaultResume = new Date()
    defaultResume.setMonth(defaultResume.getMonth() + 3)

    const requestedResume = body.resumeAt ? new Date(body.resumeAt) : defaultResume
    const maxResume = new Date()
    maxResume.setMonth(maxResume.getMonth() + 6)

    const resumeDate = requestedResume > maxResume ? maxResume : requestedResume
    const resumeTimestamp = Math.floor(resumeDate.getTime() / 1000)

    // Retrieve the Stripe subscription to get current period info
    const stripeSubscription = await stripeClient.subscriptions.retrieve(sub.stripe_subscription_id)

    let scheduleId: string

    if (sub.stripe_schedule_id) {
      // Already has a schedule — update it
      await stripeClient.subscriptionSchedules.update(sub.stripe_schedule_id, {
        phases: [
          {
            // Current phase until now (paused — no items, trial mode)
            start_date: Math.floor(Date.now() / 1000),
            end_date: resumeTimestamp,
            items: [],
            // pause_collection removed in Stripe 2026; handled via subscription pause API
          },
          {
            // Resume phase with original price
            start_date: resumeTimestamp,
            items: [{ price: sub.price_id!, quantity: 1 }],
          },
        ],
      })
      scheduleId = sub.stripe_schedule_id
    } else {
      // Create a new subscription schedule from the existing subscription
      const schedule = await stripeClient.subscriptionSchedules.create({
        from_subscription: sub.stripe_subscription_id,
      })

      scheduleId = schedule.id

      // Update the schedule to insert a pause phase
      await stripeClient.subscriptionSchedules.update(scheduleId, {
        phases: [
          {
            start_date: Math.floor(Date.now() / 1000),
            end_date: resumeTimestamp,
            items: [],
            // pause_collection removed in Stripe 2026; handled via subscription pause API
          },
          {
            start_date: resumeTimestamp,
            items: [{ price: sub.price_id!, quantity: 1 }],
          },
        ],
      })
    }

    const now = new Date().toISOString()

    await db
      .from('subscriptions')
      .update({
        stripe_schedule_id: scheduleId,
        status: 'paused',
        paused_at: now,
        resume_at: resumeDate.toISOString(),
        updated_at: now,
      })
      .eq('id', sub.id)

    await db
      .from('user_profiles')
      .update({
        subscription_status: 'paused',
        updated_at: now,
      })
      .eq('id', user.id)

    log('subscription paused', {
      userId: user.id,
      subscriptionId: sub.stripe_subscription_id,
      scheduleId,
      resumeAt: resumeDate.toISOString(),
    })

    return NextResponse.json({
      scheduleId,
      pausedAt: now,
      resumeAt: resumeDate.toISOString(),
      message: `Your subscription is paused until ${resumeDate.toLocaleDateString()}`,
    })
  } catch (err) {
    Sentry.captureException(err, { tags: { route: ROUTE } })
    const message = err instanceof Error ? err.message : 'Failed to pause subscription'
    log('error', { error: message })
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
