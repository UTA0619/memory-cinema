import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import * as Sentry from '@sentry/nextjs'

// Stripe webhooks must not have a body parser applied — we need the raw body
// for signature verification. Next.js App Router provides raw body via request.text().
export const runtime = 'nodejs'

const ROUTE = 'webhooks/stripe'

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

function tierFromPriceId(priceId: string): 'plus' | 'pro' | 'free' {
  if (priceId === process.env.STRIPE_PRICE_ID_PRO) return 'pro'
  if (priceId === process.env.STRIPE_PRICE_ID_PLUS) return 'plus'
  return 'free'
}

async function handleCheckoutCompleted(
  db: ReturnType<typeof supabase>,
  session: Stripe.Checkout.Session,
) {
  const userId = session.metadata?.supabase_user_id
  const tier = session.metadata?.tier as 'plus' | 'pro' | undefined
  const stripeSubscriptionId = session.subscription as string | null

  if (!userId || !stripeSubscriptionId) {
    log('checkout.session.completed missing metadata', {
      sessionId: session.id,
      userId,
      stripeSubscriptionId,
    })
    return
  }

  // Retrieve full subscription for period dates
  const stripeClient = stripe()
  const subscription = await stripeClient.subscriptions.retrieve(stripeSubscriptionId)
  const priceId = subscription.items.data[0]?.price.id
  const resolvedTier = tier ?? tierFromPriceId(priceId ?? '')

  const { error } = await db.from('subscriptions').upsert(
    {
      user_id: userId,
      stripe_subscription_id: stripeSubscriptionId,
      stripe_customer_id: session.customer as string,
      tier: resolvedTier,
      status: subscription.status,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      cancel_at_period_end: subscription.cancel_at_period_end,
      price_id: priceId ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'stripe_subscription_id' },
  )

  if (error) throw error

  // Sync tier to user_profiles
  await db
    .from('user_profiles')
    .update({
      subscription_tier: resolvedTier,
      subscription_status: subscription.status,
      stripe_customer_id: session.customer as string,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)

  log('checkout.session.completed processed', { userId, tier: resolvedTier, stripeSubscriptionId })
}

async function handleSubscriptionUpdated(
  db: ReturnType<typeof supabase>,
  subscription: Stripe.Subscription,
) {
  const userId = subscription.metadata?.supabase_user_id
  if (!userId) {
    log('subscription.updated missing supabase_user_id metadata', {
      subscriptionId: subscription.id,
    })
    return
  }

  const priceId = subscription.items.data[0]?.price.id
  const tier = tierFromPriceId(priceId ?? '')

  const { error } = await db.from('subscriptions').upsert(
    {
      user_id: userId,
      stripe_subscription_id: subscription.id,
      stripe_customer_id: subscription.customer as string,
      tier,
      status: subscription.status,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      cancel_at_period_end: subscription.cancel_at_period_end,
      price_id: priceId ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'stripe_subscription_id' },
  )

  if (error) throw error

  await db
    .from('user_profiles')
    .update({
      subscription_tier: tier,
      subscription_status: subscription.status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)

  log('customer.subscription.updated processed', {
    userId,
    tier,
    status: subscription.status,
    subscriptionId: subscription.id,
  })
}

async function handleSubscriptionDeleted(
  db: ReturnType<typeof supabase>,
  subscription: Stripe.Subscription,
) {
  const userId = subscription.metadata?.supabase_user_id
  if (!userId) {
    log('subscription.deleted missing supabase_user_id metadata', {
      subscriptionId: subscription.id,
    })
    return
  }

  const { error } = await db
    .from('subscriptions')
    .update({
      status: 'cancelled',
      cancel_at_period_end: false,
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscription.id)

  if (error) throw error

  await db
    .from('user_profiles')
    .update({
      subscription_tier: 'free',
      subscription_status: 'cancelled',
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)

  log('customer.subscription.deleted processed', {
    userId,
    subscriptionId: subscription.id,
  })
}

async function handlePaymentFailed(
  db: ReturnType<typeof supabase>,
  invoice: Stripe.Invoice,
) {
  const subscriptionId = invoice.subscription as string | null
  if (!subscriptionId) return

  const { data: sub } = await db
    .from('subscriptions')
    .select('user_id')
    .eq('stripe_subscription_id', subscriptionId)
    .single()

  if (!sub) {
    log('invoice.payment_failed subscription not found in DB', { subscriptionId })
    return
  }

  await db
    .from('subscriptions')
    .update({
      status: 'past_due',
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscriptionId)

  await db
    .from('user_profiles')
    .update({
      subscription_status: 'past_due',
      updated_at: new Date().toISOString(),
    })
    .eq('id', sub.user_id)

  log('invoice.payment_failed processed', {
    userId: sub.user_id,
    subscriptionId,
    invoiceId: invoice.id,
  })
}

/**
 * POST /api/webhooks/stripe
 *
 * Handles Stripe webhook events. Idempotent via Supabase upsert on
 * stripe_subscription_id. Signature verified with STRIPE_WEBHOOK_SECRET.
 */
export async function POST(request: NextRequest) {
  const rawBody = await request.text()
  const sig = request.headers.get('stripe-signature')

  if (!sig) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
  }

  const stripeClient = stripe()
  let event: Stripe.Event

  try {
    event = stripeClient.webhooks.constructEvent(
      rawBody,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!,
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Webhook signature verification failed'
    log('signature verification failed', { error: message })
    return NextResponse.json({ error: message }, { status: 400 })
  }

  log('event received', { eventId: event.id, type: event.type })

  const db = supabase()

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(db, event.data.object as Stripe.Checkout.Session)
        break

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(db, event.data.object as Stripe.Subscription)
        break

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(db, event.data.object as Stripe.Subscription)
        break

      case 'invoice.payment_failed':
        await handlePaymentFailed(db, event.data.object as Stripe.Invoice)
        break

      default:
        log('unhandled event type', { type: event.type })
    }

    return NextResponse.json({ received: true, eventId: event.id })
  } catch (err) {
    Sentry.captureException(err, { tags: { route: ROUTE, eventType: event.type, eventId: event.id } })
    const message = err instanceof Error ? err.message : 'Webhook handler error'
    log('handler error', { eventId: event.id, type: event.type, error: message })
    // Return 500 so Stripe retries the event
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
