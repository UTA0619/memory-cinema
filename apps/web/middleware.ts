/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const config = {
  matcher: [
    '/api/render/:path*',
    '/api/ai-engine/:path*',
    '/api/storage/:path*',
    '/api/billing/:path*',
    // Exclude the webhook endpoint — it uses its own Stripe signature auth
    '/((?!api/webhooks).*)',
  ],
}

type SubscriptionTier = 'free' | 'plus' | 'pro'

// Tier hierarchy: free < plus < pro
const TIER_RANK: Record<SubscriptionTier, number> = {
  free: 0,
  plus: 1,
  pro: 2,
}

/**
 * Route prefix → minimum required tier.
 * Requests to these prefixes require at least the specified tier.
 */
const ROUTE_TIER_REQUIREMENTS: Array<{ prefix: string; minTier: SubscriptionTier }> = [
  // Pro-only routes
  { prefix: '/api/render/pro', minTier: 'pro' },
  { prefix: '/api/ai-engine/advanced', minTier: 'pro' },
  // Plus or Pro routes
  { prefix: '/api/render', minTier: 'plus' },
  { prefix: '/api/ai-engine', minTier: 'plus' },
  { prefix: '/api/storage/bulk', minTier: 'plus' },
]

function getRequiredTier(pathname: string): SubscriptionTier | null {
  for (const rule of ROUTE_TIER_REQUIREMENTS) {
    if (pathname.startsWith(rule.prefix)) {
      return rule.minTier
    }
  }
  return null
}

function log(msg: string, data?: Record<string, unknown>) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), route: 'middleware', msg, ...data }))
}

async function getUserTier(
  token: string,
): Promise<{ tier: SubscriptionTier; userId: string } | null> {
  // Use service-role client to read user subscription tier
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )

  const {
    data: { user },
    error: authError,
  } = await db.auth.getUser(token)

  if (authError || !user) return null

  const { data: profile } = await db
    .from('user_profiles')
    .select('subscription_tier, subscription_status')
    .eq('id', user.id)
    .single()

  if (!profile) return { tier: 'free', userId: user.id }

  // Treat past_due and cancelled as free-tier access for gating purposes
  const effectiveTier: SubscriptionTier =
    profile.subscription_status === 'active' || profile.subscription_status === 'trialing'
      ? ((profile.subscription_tier as SubscriptionTier) ?? 'free')
      : 'free'

  return { tier: effectiveTier, userId: user.id }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const requiredTier = getRequiredTier(pathname)

  // Route does not require a subscription tier — allow through
  if (requiredTier === null) {
    return NextResponse.next()
  }

  // Extract Bearer token
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const token = authHeader.replace('Bearer ', '')

  let userInfo: { tier: SubscriptionTier; userId: string } | null = null

  try {
    userInfo = await getUserTier(token)
  } catch (err) {
    log('failed to fetch user tier', { error: err instanceof Error ? err.message : String(err) })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }

  if (!userInfo) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userRank = TIER_RANK[userInfo.tier]
  const requiredRank = TIER_RANK[requiredTier]

  if (userRank < requiredRank) {
    log('tier gate blocked', {
      userId: userInfo.userId,
      userTier: userInfo.tier,
      requiredTier,
      pathname,
    })
    return NextResponse.json(
      {
        error: 'Subscription upgrade required',
        requiredTier,
        currentTier: userInfo.tier,
        upgradeUrl: '/billing/plans',
      },
      { status: 402 },
    )
  }

  // Pass user info downstream via headers to avoid double-fetching in route handlers
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-user-id', userInfo.userId)
  requestHeaders.set('x-subscription-tier', userInfo.tier)

  return NextResponse.next({ request: { headers: requestHeaders } })
}
