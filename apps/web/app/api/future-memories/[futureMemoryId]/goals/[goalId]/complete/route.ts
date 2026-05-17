import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

const log = (msg: string, data?: Record<string, unknown>) =>
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      route: 'future-memories/goals/complete',
      msg,
      ...data,
    }),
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

/**
 * POST /api/future-memories/[futureMemoryId]/goals/[goalId]/complete
 *
 * Marks a future_memory_goal as complete and inserts an entry into the
 * emotional timeline (emotion_data_points table) with a GPT-4o generated
 * milestone reflection note.
 *
 * Body (optional):
 * {
 *   completedAt?: string       // ISO date, default: today
 *   generateReflection?: boolean  // default: true
 * }
 *
 * Returns: { goal, milestone, reflectionGenerated }
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ futureMemoryId: string; goalId: string }> },
) {
  const { futureMemoryId, goalId } = await params
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const db = supabase()
    const body = (await request.json().catch(() => ({}))) as {
      completedAt?: string
      generateReflection?: boolean
    }

    // Load future memory for ownership check + context
    const { data: futureMem } = await db
      .from('future_memories')
      .select('id, title, category, intended_emotion')
      .eq('id', futureMemoryId)
      .eq('user_id', user.id)
      .single()

    if (!futureMem) {
      return NextResponse.json({ error: 'Future memory not found' }, { status: 404 })
    }

    // Load the goal
    const { data: goal } = await db
      .from('future_memory_goals')
      .select('id, title, description, is_completed, completed_at, created_at')
      .eq('id', goalId)
      .eq('future_memory_id', futureMemoryId)
      .single()

    if (!goal) {
      return NextResponse.json({ error: 'Goal not found' }, { status: 404 })
    }

    if (goal.is_completed) {
      return NextResponse.json(
        { error: 'Goal is already marked complete' },
        { status: 409 },
      )
    }

    const completedAt = body.completedAt ?? new Date().toISOString().slice(0, 10)

    // Mark goal complete
    const { error: updateError } = await db
      .from('future_memory_goals')
      .update({
        is_completed: true,
        completed_at: completedAt,
        updated_at: new Date().toISOString(),
      })
      .eq('id', goalId)

    if (updateError) throw updateError

    log('goal marked complete', { futureMemoryId, goalId, completedAt })

    // Build emotional timeline milestone
    const { buildGoalMilestone } = await import('@memory-cinema/ai-engine')
    const { milestone, reflectionGenerated } = await buildGoalMilestone({
      futureMemory: {
        id: futureMem.id,
        title: futureMem.title,
        category: futureMem.category,
        intendedEmotion: futureMem.intended_emotion,
      },
      goal: {
        id: goal.id,
        title: goal.title,
        description: goal.description ?? undefined,
        createdAt: goal.created_at,
      },
      completedAt,
      userName: user.user_metadata?.full_name as string | undefined,
      generateReflection: body.generateReflection,
    })

    // Insert the emotional timeline entry
    const { error: insertError } = await db.from('emotion_data_points').insert({
      user_id: user.id,
      date: milestone.date,
      emotion: milestone.emotion,
      score: milestone.score,
      memory_id: null,           // linked to future memory, not a regular memory
      future_memory_id: milestone.futureMemoryId,
      goal_id: milestone.goalId,
      source: milestone.source,
      note: milestone.reflectionNote ?? null,
      created_at: new Date().toISOString(),
    })

    if (insertError) {
      // Non-fatal — log but don't fail the response; goal completion is still saved
      Sentry.captureException(insertError, { tags: { futureMemoryId, goalId } })
      log('failed to insert timeline milestone', {
        futureMemoryId,
        goalId,
        error: insertError.message,
      })
    } else {
      log('emotional timeline milestone inserted', {
        futureMemoryId,
        goalId,
        emotion: milestone.emotion,
        reflectionGenerated,
      })
    }

    return NextResponse.json({
      goal: { ...goal, is_completed: true, completed_at: completedAt },
      milestone,
      reflectionGenerated,
    })
  } catch (err) {
    Sentry.captureException(err, { tags: { futureMemoryId, goalId } })
    const message = err instanceof Error ? err.message : 'Failed to complete goal'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
