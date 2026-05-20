/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import * as Sentry from '@sentry/nextjs'

const ROUTE = 'billing/upgrade'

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

const TIER_PRICE_IDS: Record<string, string | undefined> = {
  plus: process.env.STRIPE_PRICE_ID_PLUS,
  pro: process.env.STRIPE_PRICE_ID_PRO,
}

/**
 * POST /api/billing/upgrade
 *
 * Two-step plan change with Stripe proration preview + optional confirm.
 *
 * Body:
 *   { tier: 'plus' | 'pro', confirm?: boolean }
 *
 * When confirm=false (default): returns proration preview (amount due, credit).
 * When confirm=true: applies the plan change immediately with proration.
 *
 * Returns:
 *   { preview: { amountDue, creditBalance, effectiveDate } } | { subscription }
 */
export async function POST(request: NextRequest) {
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = (await request.json()) as { tier?: string; confirm?: boolean }
    const { tier, confirm = false } = body

    if (!tier || !['plus', 'pro'].includes(tier)) {
      return NextResponse.json({ error: 'Invalid tier. Must be "plus" or "pro".' }, { status: 400 })
    }

    const newPriceId = TIER_PRICE_IDS[tier]
    if (!newPriceId) {
      return NextResponse.json(
        { error: `Price ID not configured for tier: ${tier}` },
        { status: 500 },
      )
    }

    const db = supabase()
    const stripeClient = stripe()

    // Load current subscription
    const { data: sub } = await db
      .from('subscriptions')
      .select('stripe_subscription_id, tier, price_id, status')
      .eq('user_id', user.id)
      .in('status', ['active', 'trialing'])
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (!sub?.stripe_subscription_id) {
      return NextResponse.json(
        { error: 'No active subscription found. Use /api/billing/checkout to subscribe.' },
        { status: 404 },
      )
    }

    if (sub.price_id === newPriceId) {
      return NextResponse.json(
        { error: `Already subscribed to the ${tier} plan.` },
        { status: 409 },
      )
    }

    const subscription = await stripeClient.subscriptions.retrieve(sub.stripe_subscription_id)
    const subscriptionItemId = subscription.items.data[0]?.id

    if (!subscriptionItemId) {
      return NextResponse.json({ error: 'Subscription item not found' }, { status: 500 })
    }

    const prorationDate = Math.floor(Date.now() / 1000)

    if (!confirm) {
      // Preview proration — do not apply changes
      // Stripe 2026: createPreview replaces retrieveUpcoming
      const invoice = await (stripeClient.invoices as any).createPreview({
        customer: subscription.customer as string,
        subscription: sub.stripe_subscription_id,
        subscription_details: {
          items: [{ id: subscriptionItemId, price: newPriceId }],
          proration_behavior: 'create_prorations',
          proration_date: prorationDate,
        },
      })

      const preview = {
        amountDue: invoice.amount_due,
        amountDueDollars: invoice.amount_due / 100,
        creditBalance: invoice.starting_balance,
        currency: invoice.currency,
        effectiveDate: new Date(prorationDate * 1000).toISOString(),
        newTier: tier,
        currentTier: sub.tier,
      }

      log('proration preview generated', {
        userId: user.id,
        currentTier: sub.tier,
        newTier: tier,
        amountDue: invoice.amount_due,
      })

      return NextResponse.json({ preview })
    }

    // Confirm: apply the plan change with proration
    const isDowngrade = (() => {
      const tierRank: Record<string, number> = { free: 0, plus: 1, pro: 2 }
      return (tierRank[tier] ?? 0) < (tierRank[sub.tier] ?? 0)
    })()

    const updatedSubscription = (await stripeClient.subscriptions.update(
      sub.stripe_subscription_id,
      {
        items: [{ id: subscriptionItemId, price: newPriceId }],
        proration_behavior: isDowngrade ? 'none' : 'create_prorations',
        proration_date: isDowngrade ? undefined : prorationDate,
        billing_cycle_anchor: isDowngrade ? 'unchanged' : undefined,
        metadata: { supabase_user_id: user.id, tier },
      },
    )) as unknown as Stripe.Subscription

    // Sync to DB immediately (webhook will also update, this is optimistic)
    await db
      .from('subscriptions')
      .update({
        tier,
        price_id: newPriceId,
        status: updatedSubscription.status,
        current_period_end: new Date(updatedSubscription.current_period_end * 1000).toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('stripe_subscription_id', sub.stripe_subscription_id)

    await db
      .from('user_profiles')
      .update({
        subscription_tier: tier,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)

    log('plan change applied', {
      userId: user.id,
      previousTier: sub.tier,
      newTier: tier,
      isDowngrade,
      subscriptionId: sub.stripe_subscription_id,
    })

    return NextResponse.json({
      subscription: {
        id: updatedSubscription.id,
        tier,
        status: updatedSubscription.status,
        currentPeriodEnd: new Date(updatedSubscription.current_period_end * 1000).toISOString(),
        isDowngrade,
      },
    })
  } catch (err) {
    Sentry.captureException(err, { tags: { route: ROUTE } })
    const message = err instanceof Error ? err.message : 'Failed to process plan change'
    log('error', { error: message })
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
