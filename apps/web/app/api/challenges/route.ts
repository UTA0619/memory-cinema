/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

/**
 * Issue #122 – Challenge Feature
 * GET  /api/challenges  – list active memory collection challenges
 * POST /api/challenges  – create a new challenge
 */

function supabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

function getUser(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) return null
  return supabase().auth.getUser(authHeader.replace('Bearer ', ''))
}

// GET /api/challenges
export async function GET(request: NextRequest) {
  const sp = new URL(request.url).searchParams
  const status = sp.get('status') ?? 'active'
  const limit = Math.min(Number(sp.get('limit') ?? '20'), 100)

  const db = supabase()

  const { data, error } = await db
    .from('challenges')
    .select('id, title, description, theme, starts_at, ends_at, participant_count, created_at')
    .eq('status', status)
    .order('starts_at', { ascending: false })
    .limit(limit)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ challenges: data ?? [] })
}

// POST /api/challenges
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

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { title, description, theme, starts_at, ends_at } = body as {
    title?: string
    description?: string
    theme?: string
    starts_at?: string
    ends_at?: string
  }

  if (!title || !theme || !starts_at || !ends_at) {
    return NextResponse.json(
      { error: 'Missing required fields: title, theme, starts_at, ends_at' },
      { status: 400 },
    )
  }

  const { data, error } = await db
    .from('challenges')
    .insert({
      title,
      description: description ?? null,
      theme,
      starts_at,
      ends_at,
      created_by: user.id,
      status: 'active',
      participant_count: 0,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ challenge: data }, { status: 201 })
}
