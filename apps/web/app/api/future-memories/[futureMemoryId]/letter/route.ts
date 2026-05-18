/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

const log = (msg: string, data?: Record<string, unknown>) =>
  console.log(
    JSON.stringify({ ts: new Date().toISOString(), route: 'future-memories/letter', msg, ...data }),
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
 * POST /api/future-memories/[futureMemoryId]/letter
 *
 * Generates a letter-to-future-self narration for a future memory.
 * The letter is stored on the future_memories row (letter_text column)
 * and returned as narration lines for scene synthesis.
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

    const { data: memory } = await db
      .from('future_memories')
      .select('id, title, description, intended_emotion, category, target_date')
      .eq('id', futureMemoryId)
      .eq('user_id', user.id)
      .single()

    if (!memory) return NextResponse.json({ error: 'Future memory not found' }, { status: 404 })

    const body = (await request.json().catch(() => ({}))) as {
      milestones?: string[]
      targetWords?: number
    }

    log('generating letter', { futureMemoryId })

    const { generateLetterNarration } = await import('@memory-cinema/ai-engine')
    const result = await generateLetterNarration({
      futureMemoryTitle: memory.title,
      futureMemoryDescription: memory.description ?? undefined,
      intendedEmotion: memory.intended_emotion,
      category: memory.category,
      targetDate: memory.target_date ?? undefined,
      milestones: body.milestones,
      targetWords: body.targetWords,
      userName: user.user_metadata?.full_name as string | undefined,
    })

    // Save letter text on the future memory row
    await db
      .from('future_memories')
      .update({ letter_text: result.letterText, updated_at: new Date().toISOString() })
      .eq('id', futureMemoryId)

    log('letter generated', { futureMemoryId, lines: result.narrationLines.length })
    return NextResponse.json(result)
  } catch (err) {
    Sentry.captureException(err, { tags: { futureMemoryId } })
    const message = err instanceof Error ? err.message : 'Failed to generate letter'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
