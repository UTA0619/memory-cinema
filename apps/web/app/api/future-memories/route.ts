/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'
import { CreateFutureMemorySchema } from '@memory-cinema/types'

const log = (msg: string, data?: Record<string, unknown>) =>
  console.log(
    JSON.stringify({ ts: new Date().toISOString(), route: 'future-memories', msg, ...data }),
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

// ------------------------------------------------------------------
// GET /api/future-memories
// List future memories for the authenticated user
// ------------------------------------------------------------------

export async function GET(request: NextRequest) {
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const sp = await Promise.resolve(new URL(request.url).searchParams)
  const status = sp.get('status')
  const limit = Math.min(Number(sp.get('limit') ?? '20'), 50)
  const cursor = sp.get('cursor')

  try {
    let query = supabase()
      .from('future_memories')
      .select(
        'id, title, description, intended_emotion, category, target_date, reveal_date, status, thumbnail_url, output_url, created_at',
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (status) query = query.eq('status', status)
    if (cursor) query = query.lt('created_at', cursor)

    const { data, error } = await query
    if (error) throw error

    const nextCursor = data && data.length === limit ? data[data.length - 1].created_at : null
    return NextResponse.json({ futureMemories: data ?? [], nextCursor })
  } catch (err) {
    Sentry.captureException(err)
    return NextResponse.json({ error: 'Failed to list future memories' }, { status: 500 })
  }
}

// ------------------------------------------------------------------
// POST /api/future-memories
// Create a future memory and trigger scenario generation
// ------------------------------------------------------------------

export async function POST(request: NextRequest) {
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let rawBody: unknown
  try {
    rawBody = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parseResult = CreateFutureMemorySchema.safeParse(rawBody)
  if (!parseResult.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parseResult.error.issues },
      { status: 400 },
    )
  }

  const payload = parseResult.data

  try {
    const db = supabase()
    const { data: record, error: insertError } = await db
      .from('future_memories')
      .insert({
        user_id: user.id,
        title: payload.title,
        description: payload.description,
        intended_emotion: payload.intendedEmotion,
        category: payload.category,
        target_date: payload.targetDate,
        reveal_date: payload.revealDate,
        vision_images: payload.visionImages ?? null,
        status: 'draft',
      })
      .select('id, title, status, created_at')
      .single()

    if (insertError || !record) throw insertError ?? new Error('Insert returned no record')

    log('future memory created', { id: record.id, category: payload.category })

    // Trigger async scenario generation via workflow
    const { start } = await import('workflow/api')
    const { futureScenarioWorkflow } = await import('../../workflows/future-scenario')
    const run = await start(futureScenarioWorkflow, [record.id, user.id])

    return NextResponse.json({ futureMemory: record, runId: run.runId }, { status: 201 })
  } catch (err) {
    Sentry.captureException(err)
    const message = err instanceof Error ? err.message : 'Failed to create future memory'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
