/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'
import { estimateRenderCost, costTierLabel } from '@memory-cinema/ai-engine/cost-estimate'

const log = (msg: string, data?: Record<string, unknown>) =>
  console.log(
    JSON.stringify({ ts: new Date().toISOString(), route: 'render/estimate', msg, ...data }),
  )

function supabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

/**
 * POST /api/render/estimate
 *
 * Returns a cost estimate for a render job before it is submitted.
 * Displayed in the render confirmation modal so users understand
 * what API costs they're incurring.
 *
 * Body: {
 *   memoryId: string   — used to look up the scene count
 *   format: 'trailer' | 'documentary'
 *   includeNarration?: boolean  (default true)
 * }
 *
 * Returns: {
 *   breakdown: CostBreakdown,
 *   tier: 'free' | 'low' | 'medium' | 'high',
 *   sceneCount: number
 * }
 */
export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = supabase()
  const {
    data: { user },
    error: authError,
  } = await db.auth.getUser(authHeader.replace('Bearer ', ''))
  if (authError || !user) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
  }

  let body: { memoryId?: string; format?: string; includeNarration?: boolean }
  try {
    body = (await request.json()) as typeof body
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { memoryId, format = 'trailer', includeNarration = true } = body

  if (!memoryId) return NextResponse.json({ error: 'memoryId is required' }, { status: 400 })
  if (!['trailer', 'documentary'].includes(format)) {
    return NextResponse.json({ error: 'format must be trailer or documentary' }, { status: 400 })
  }

  // Count scenes for this memory
  const { count, error: countError } = await db
    .from('scenes')
    .select('id', { count: 'exact', head: true })
    .eq('memory_id', memoryId)

  if (countError) {
    Sentry.captureException(countError, { tags: { memoryId } })
    return NextResponse.json({ error: 'Failed to count scenes' }, { status: 500 })
  }

  const sceneCount = count ?? 0

  const breakdown = estimateRenderCost({
    format: format as 'trailer' | 'documentary',
    sceneCount,
    includeNarration,
  })

  log('estimate computed', {
    memoryId,
    format,
    sceneCount,
    totalUsd: breakdown.totalUsd,
    tier: costTierLabel(breakdown.totalUsd),
  })

  return NextResponse.json({
    breakdown,
    tier: costTierLabel(breakdown.totalUsd),
    sceneCount,
  })
}
