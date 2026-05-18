/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

const log = (msg: string, data?: Record<string, unknown>) =>
  console.log(JSON.stringify({ ts: new Date().toISOString(), route: 'life-coach', msg, ...data }))

function supabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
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
 * POST /api/life-coach
 *
 * Analyses the authenticated user's future memories and returns a set of
 * weekly coaching prompts.  Results are cached per user per ISO week — a
 * subsequent call for the same week returns the cached result instead of
 * hitting GPT-4o again.
 *
 * Body (optional): { weekOf?: string }   — ISO week, e.g. "2025-W20"
 *
 * Returns: LifeCoachResult
 */
export async function POST(request: NextRequest) {
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const db = supabase()
    const body = (await request.json().catch(() => ({}))) as { weekOf?: string }

    // Determine week
    const weekOf = body.weekOf ?? currentISOWeek()

    // Check cache
    const { data: cached } = await db
      .from('life_coach_prompts')
      .select('result')
      .eq('user_id', user.id)
      .eq('week_of', weekOf)
      .single()

    if (cached?.result) {
      log('returning cached prompts', { userId: user.id, weekOf })
      return NextResponse.json(cached.result)
    }

    // Load all future memories for the user
    const { data: memories } = await db
      .from('future_memories')
      .select(
        'id, title, description, intended_emotion, category, target_date, is_unlocked, comparison_result',
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (!memories?.length) {
      return NextResponse.json(
        { error: 'No future memories found. Create some future memories first.' },
        { status: 422 },
      )
    }

    const futureMemories = memories.map((m) => ({
      id: m.id,
      title: m.title,
      description: m.description ?? undefined,
      intendedEmotion: m.intended_emotion,
      category: m.category,
      targetDate: m.target_date ?? undefined,
      isUnlocked: !!m.is_unlocked,
      alignmentScore:
        m.comparison_result != null
          ? (m.comparison_result as { alignmentScore?: number }).alignmentScore
          : undefined,
    }))

    log('generating life coach prompts', {
      userId: user.id,
      weekOf,
      memoryCount: futureMemories.length,
    })

    const { generateLifeCoachPrompts } = await import('@memory-cinema/ai-engine')
    const result = await generateLifeCoachPrompts({
      futureMemories,
      userName: user.user_metadata?.full_name as string | undefined,
      weekOf,
    })

    // Cache result
    await db.from('life_coach_prompts').upsert(
      {
        user_id: user.id,
        week_of: weekOf,
        result,
        created_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,week_of' },
    )

    log('life coach prompts generated', {
      userId: user.id,
      weekOf,
      promptCount: result.weeklyPrompts.length,
      patternCount: result.patterns.length,
    })

    return NextResponse.json(result)
  } catch (err) {
    Sentry.captureException(err, { tags: { userId: user.id } })
    const message = err instanceof Error ? err.message : 'Failed to generate coaching prompts'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

function currentISOWeek(): string {
  const date = new Date()
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7)
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}
