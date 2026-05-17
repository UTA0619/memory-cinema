import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import * as Sentry from '@sentry/nextjs'

const ROUTE = 'billing/checkout-annual'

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

const ANNUAL_PRICE_IDS: Record<string, string | undefined> = {
  plus: process.env.STRIPE_PRICE_ID_PLUS_ANNUAL,
  pro: process.env.STRIPE_PRICE_ID_PRO_ANNUAL,
}

/**
 * POST /api/billing/checkout-annual
 *
 * Creates a Stripe Checkout session for annual billing.
 * Uses subscription schedules to enable pause/resume on annual plans.
 *
 * Body: { tier: 'plus' | 'pro' }
 *
 * Returns: { sessionId, url }
 */
export async function POST(request: NextRequest) {
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = (await request.json()) as { tier?: string }
    const { tier } = body

    if (!tier || !['plus', 'pro'].includes(tier)) {
      return NextResponse.json(
        { error: 'Invalid tier. Must be "plus" or "pro".' },
        { status: 400 },
      )
    }

    const annualPriceId = ANNUAL_PRICE_IDS[tier]
    if (!annualPriceId) {
      return NextResponse.json(
        { error: `Annual price ID not configured for tier: ${tier}. Set STRIPE_PRICE_ID_${tier.toUpperCase()}_ANNUAL.` },
        { status: 500 },
      )
    }

    const db = supabase()
    const stripeClient = stripe()

    const { data: profile } = await db
      .from('user_profiles')
      .select('stripe_customer_id, email')
      .eq('id', user.id)
      .single()

    let stripeCustomerId: string | undefined = profile?.stripe_customer_id ?? undefined

    if (!stripeCustomerId) {
      const customer = await stripeClient.customers.create({
        email: user.email ?? profile?.email,
        metadata: { supabase_user_id: user.id },
      })
      stripeCustomerId = customer.id

      await db
        .from('user_profiles')
        .update({ stripe_customer_id: stripeCustomerId, updated_at: new Date().toISOString() })
        .eq('id', user.id)
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

    const session = await stripeClient.checkout.sessions.create({
      customer: stripeCustomerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: annualPriceId, quantity: 1 }],
      success_url: `${appUrl}/billing/success?session_id={CHECKOUT_SESSION_ID}&interval=annual`,
      cancel_url: `${appUrl}/billing/plans`,
      subscription_data: {
        metadata: { supabase_user_id: user.id, tier, billing_interval: 'year' },
      },
      metadata: { supabase_user_id: user.id, tier, billing_interval: 'year' },
      allow_promotion_codes: true,
    })

    log('annual checkout session created', { userId: user.id, tier, sessionId: session.id })

    return NextResponse.json({ sessionId: session.id, url: session.url })
  } catch (err) {
    Sentry.captureException(err, { tags: { route: ROUTE } })
    const message = err instanceof Error ? err.message : 'Failed to create annual checkout session'
    log('error', { error: message })
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
