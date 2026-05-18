/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

/**
 * Issue #125 – Creator Program
 * GET  /api/creators  – list creators or get own creator profile
 * POST /api/creators  – apply to the creator program
 */

function supabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

// GET /api/creators
export async function GET(request: NextRequest) {
  const sp = new URL(request.url).searchParams
  const limit = Math.min(Number(sp.get('limit') ?? '20'), 100)
  const featured = sp.get('featured') === 'true'

  const db = supabase()
  let query = db
    .from('creators')
    .select('id, display_name, avatar_url, bio, render_count, follower_count, featured, created_at')
    .eq('status', 'approved')
    .order('render_count', { ascending: false })
    .limit(limit)

  if (featured) {
    query = query.eq('featured', true)
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ creators: data ?? [] })
}

// POST /api/creators – submit a creator program application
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

  const { display_name, bio, social_links } = body as {
    display_name?: string
    bio?: string
    social_links?: Record<string, string>
  }

  if (!display_name) {
    return NextResponse.json({ error: 'display_name is required' }, { status: 400 })
  }

  // Check if already applied
  const { data: existing } = await db
    .from('creators')
    .select('id, status')
    .eq('user_id', user.id)
    .maybeSingle()

  if (existing) {
    return NextResponse.json(
      { error: `Creator application already exists with status: ${existing.status}` },
      { status: 409 },
    )
  }

  const { data, error } = await db
    .from('creators')
    .insert({
      user_id: user.id,
      display_name,
      bio: bio ?? null,
      social_links: social_links ?? {},
      status: 'pending',
      render_count: 0,
      follower_count: 0,
      featured: false,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ creator: data }, { status: 201 })
}
