/* eslint-disable */
/**
 * GET /api/cron/aggregate-emotions
 * Nightly cron at 01:00 UTC: "0 1 * * *"
 * For each user, groups memories by date + emotion and upserts
 * emotion_aggregations rows. Auth via CRON_SECRET header.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// Max users to process in a single cron invocation (to stay within timeout)
const MAX_USERS_PER_RUN = 500

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

interface RawMemory {
  id: string
  user_id: string
  date: string | null
  emotion_scores: Record<string, number> | null
  dominant_emotion: string | null
}

interface AggregationKey {
  userId: string
  date: string
  emotion: string
}

interface AggregationValue {
  scoreSum: number
  count: number
}

export async function GET(request: NextRequest) {
  // Verify cron secret
  const cronSecret = request.headers.get('x-cron-secret')
  if (cronSecret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // ── Fetch recent memories (updated in last 48h for incremental processing) ──
    const since = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()

    const { data: memories, error: memoriesError } = await supabase
      .from('memories')
      .select('id, user_id, date, emotion_scores, dominant_emotion')
      .eq('status', 'processed')
      .not('date', 'is', null)
      .gte('updated_at', since)
      .order('user_id', { ascending: true })
      .limit(MAX_USERS_PER_RUN * 100) // rough upper bound

    if (memoriesError) {
      Sentry.captureException(memoriesError)
      console.error(
        JSON.stringify({
          level: 'error',
          msg: 'aggregate_fetch_failed',
          err: memoriesError.message,
        }),
      )
      return NextResponse.json({ error: 'Failed to fetch memories' }, { status: 500 })
    }

    if (!memories || memories.length === 0) {
      console.log(JSON.stringify({ level: 'info', msg: 'aggregate_emotions_no_data' }))
      return NextResponse.json({ upserted: 0, users: 0 })
    }

    // ── Group by (userId, date, emotion) ──────────────────────────────────────
    const aggregationMap = new Map<string, AggregationValue>()

    for (const memory of memories as RawMemory[]) {
      if (!memory.date) continue

      // Normalise date to YYYY-MM-DD
      const date = memory.date.slice(0, 10)

      // Use emotion_scores if available, otherwise fall back to dominant_emotion
      const scores: Record<string, number> = memory.emotion_scores ?? {}

      if (Object.keys(scores).length === 0 && memory.dominant_emotion) {
        scores[memory.dominant_emotion] = 1.0
      }

      for (const [emotion, score] of Object.entries(scores)) {
        if (score <= 0) continue

        const key = `${memory.user_id}|${date}|${emotion}`
        const existing = aggregationMap.get(key) ?? { scoreSum: 0, count: 0 }
        existing.scoreSum += score
        existing.count += 1
        aggregationMap.set(key, existing)
      }
    }

    // ── Upsert aggregations ───────────────────────────────────────────────────
    const upsertRows = Array.from(aggregationMap.entries()).map(([key, agg]) => {
      const [userId, date, emotion] = key.split('|') as [string, string, string]
      return {
        user_id: userId,
        date,
        emotion,
        score: Math.min(1, agg.scoreSum / agg.count), // average, capped at 1
        memory_count: agg.count,
        updated_at: new Date().toISOString(),
      }
    })

    const BATCH_SIZE = 200
    let totalUpserted = 0

    for (let i = 0; i < upsertRows.length; i += BATCH_SIZE) {
      const batch = upsertRows.slice(i, i + BATCH_SIZE)
      const { error: upsertError } = await supabase
        .from('emotion_aggregations')
        .upsert(batch, { onConflict: 'user_id,date,emotion' })

      if (upsertError) {
        Sentry.captureException(upsertError, { extra: { batch: i } })
        console.error(
          JSON.stringify({
            level: 'error',
            msg: 'aggregate_upsert_failed',
            batch: i,
            err: upsertError.message,
          }),
        )
      } else {
        totalUpserted += batch.length
      }
    }

    const uniqueUsers = new Set(upsertRows.map((r) => r.user_id)).size

    console.log(
      JSON.stringify({
        level: 'info',
        msg: 'aggregate_emotions_complete',
        upserted: totalUpserted,
        users: uniqueUsers,
        memoriesProcessed: memories.length,
      }),
    )

    return NextResponse.json({ upserted: totalUpserted, users: uniqueUsers })
  } catch (err) {
    Sentry.captureException(err)
    console.error(
      JSON.stringify({ level: 'error', msg: 'aggregate_emotions_error', err: String(err) }),
    )
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
