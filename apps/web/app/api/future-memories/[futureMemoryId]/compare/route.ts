/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

const log = (msg: string, data?: Record<string, unknown>) =>
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      route: 'future-memories/compare',
      msg,
      ...data,
    }),
  )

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
 * POST /api/future-memories/[futureMemoryId]/compare
 *
 * Renders a side-by-side comparison between a revealed future memory and a
 * matching past memory.  The past memory can be supplied explicitly via
 * `pastMemoryId` in the body, or the route will attempt to auto-match by
 * finding the past memory closest in date to the future memory's reveal_date.
 *
 * Body: { pastMemoryId?: string }
 *
 * Returns: PastFutureCompareResult
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ futureMemoryId: string }> },
) {
  const { futureMemoryId } = await params
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const db = supabase()
    const body = (await request.json().catch(() => ({}))) as { pastMemoryId?: string }

    // Load future memory
    const { data: futureMem } = await db
      .from('future_memories')
      .select(
        'id, title, description, intended_emotion, category, target_date, reveal_date, letter_text, is_unlocked',
      )
      .eq('id', futureMemoryId)
      .eq('user_id', user.id)
      .single()

    if (!futureMem) {
      return NextResponse.json({ error: 'Future memory not found' }, { status: 404 })
    }

    if (!futureMem.is_unlocked) {
      return NextResponse.json(
        { error: 'Future memory has not been revealed yet' },
        { status: 422 },
      )
    }

    // Resolve the past memory
    let pastMem: {
      id: string
      title: string
      description: string | null
      date: string | null
      dominant_emotion: string | null
      location: string | null
    } | null = null

    if (body.pastMemoryId) {
      const { data } = await db
        .from('memories')
        .select('id, title, description, date, dominant_emotion, location')
        .eq('id', body.pastMemoryId)
        .eq('user_id', user.id)
        .single()
      pastMem = data
    } else {
      // Auto-match: past memory with date closest to reveal_date
      const revealDate = futureMem.reveal_date ?? futureMem.target_date
      if (revealDate) {
        const { data } = await db
          .from('memories')
          .select('id, title, description, date, dominant_emotion, location')
          .eq('user_id', user.id)
          .not('date', 'is', null)
          .order('date', { ascending: false })
          .limit(50)

        if (data?.length) {
          // Pick the entry whose date is closest to revealDate
          const target = new Date(revealDate).getTime()
          pastMem = data.reduce((best, cur) => {
            const bestDiff = Math.abs(new Date(best.date!).getTime() - target)
            const curDiff = Math.abs(new Date(cur.date!).getTime() - target)
            return curDiff < bestDiff ? cur : best
          })
        }
      }
    }

    if (!pastMem) {
      return NextResponse.json(
        { error: 'No past memory found to compare against' },
        { status: 404 },
      )
    }

    log('generating comparison', {
      futureMemoryId,
      pastMemoryId: pastMem.id,
    })

    const { generatePastFutureComparison } = await import('@memory-cinema/ai-engine')
    const result = await generatePastFutureComparison({
      futureMemory: {
        id: futureMem.id,
        title: futureMem.title,
        description: futureMem.description ?? undefined,
        intendedEmotion: futureMem.intended_emotion,
        category: futureMem.category,
        targetDate: futureMem.target_date ?? undefined,
        letterText: futureMem.letter_text ?? undefined,
      },
      pastMemory: {
        id: pastMem.id,
        title: pastMem.title,
        description: pastMem.description ?? undefined,
        date: pastMem.date ?? undefined,
        dominantEmotion: pastMem.dominant_emotion ?? undefined,
        location: pastMem.location ?? undefined,
      },
      userName: user.user_metadata?.full_name as string | undefined,
    })

    // Persist the comparison result on the future memory row
    await db
      .from('future_memories')
      .update({
        comparison_result: result,
        compared_memory_id: pastMem.id,
        updated_at: new Date().toISOString(),
      })
      .eq('id', futureMemoryId)

    log('comparison generated', {
      futureMemoryId,
      pastMemoryId: pastMem.id,
      alignmentScore: result.alignmentScore,
    })

    return NextResponse.json(result)
  } catch (err) {
    Sentry.captureException(err, { tags: { futureMemoryId } })
    const message = err instanceof Error ? err.message : 'Failed to generate comparison'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
