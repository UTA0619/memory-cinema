import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

const ROUTE = 'billing/usage'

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

function currentYearMonth(): string {
  return new Date().toISOString().slice(0, 7) // 'YYYY-MM'
}

// Tier usage limits
const TIER_LIMITS = {
  free: { renderCount: 5, storageMb: 500, aiCostCents: 100 },
  plus: { renderCount: 50, storageMb: 10_000, aiCostCents: 2_000 },
  pro: { renderCount: 500, storageMb: 100_000, aiCostCents: 20_000 },
} as const

type Tier = keyof typeof TIER_LIMITS

/**
 * GET /api/billing/usage
 *
 * Returns usage for the current billing month and tier limits.
 */
export async function GET(request: NextRequest) {
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const db = supabase()
    const yearMonth = currentYearMonth()

    const [usageResult, profileResult] = await Promise.all([
      db
        .from('subscription_usage')
        .select('render_count, ai_cost_cents, storage_bytes')
        .eq('user_id', user.id)
        .eq('year_month', yearMonth)
        .single(),
      db
        .from('user_profiles')
        .select('subscription_tier')
        .eq('id', user.id)
        .single(),
    ])

    const tier = (profileResult.data?.subscription_tier ?? 'free') as Tier
    const limits = TIER_LIMITS[tier] ?? TIER_LIMITS.free

    const usage = usageResult.data ?? {
      render_count: 0,
      ai_cost_cents: 0,
      storage_bytes: 0,
    }

    return NextResponse.json({
      yearMonth,
      tier,
      usage: {
        renderCount: usage.render_count,
        aiCostCents: usage.ai_cost_cents,
        aiCostDollars: usage.ai_cost_cents / 100,
        storageBytes: usage.storage_bytes,
        storageMb: Math.round(usage.storage_bytes / (1024 * 1024)),
      },
      limits: {
        renderCount: limits.renderCount,
        storageMb: limits.storageMb,
        aiCostCents: limits.aiCostCents,
        aiCostDollars: limits.aiCostCents / 100,
      },
      percentUsed: {
        renderCount: Math.min(100, Math.round((usage.render_count / limits.renderCount) * 100)),
        storageMb: Math.min(
          100,
          Math.round(
            (usage.storage_bytes / (1024 * 1024) / limits.storageMb) * 100,
          ),
        ),
        aiCost: Math.min(100, Math.round((usage.ai_cost_cents / limits.aiCostCents) * 100)),
      },
    })
  } catch (err) {
    Sentry.captureException(err, { tags: { route: ROUTE } })
    const message = err instanceof Error ? err.message : 'Failed to fetch usage'
    log('error', { error: message })
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

/**
 * POST /api/billing/usage/track (internal)
 *
 * Increments usage counters. Called internally by render and AI engine routes.
 *
 * Body: { renderCount?: number, aiCostCents?: number, storageBytesDelta?: number }
 */
export async function POST(request: NextRequest) {
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = (await request.json()) as {
      renderCount?: number
      aiCostCents?: number
      storageBytesDelta?: number
    }

    const db = supabase()
    const yearMonth = currentYearMonth()
    const now = new Date().toISOString()

    // Upsert usage row, incrementing the requested counters atomically via RPC
    const { error } = await db.rpc('increment_subscription_usage', {
      p_user_id: user.id,
      p_year_month: yearMonth,
      p_render_count: body.renderCount ?? 0,
      p_ai_cost_cents: body.aiCostCents ?? 0,
      p_storage_bytes: body.storageBytesDelta ?? 0,
      p_now: now,
    })

    if (error) throw error

    log('usage tracked', {
      userId: user.id,
      yearMonth,
      renderCount: body.renderCount,
      aiCostCents: body.aiCostCents,
      storageBytesDelta: body.storageBytesDelta,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    Sentry.captureException(err, { tags: { route: ROUTE } })
    const message = err instanceof Error ? err.message : 'Failed to track usage'
    log('error', { error: message })
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
