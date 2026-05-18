/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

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
 * GET /api/render/history
 *
 * Returns the render version history for the authenticated user.
 * Supports filtering by memory_id and pagination via cursor.
 *
 * Query params:
 *   memory_id  — filter to a specific memory (recommended)
 *   limit      — page size (default 20, max 50)
 *   cursor     — ISO timestamp for cursor-based pagination (created_at < cursor)
 *   format     — filter by format (trailer | documentary)
 */
export async function GET(request: NextRequest) {
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const sp = await Promise.resolve(new URL(request.url).searchParams)
  const memoryId = sp.get('memory_id')
  const limit = Math.min(Number(sp.get('limit') ?? '20'), 50)
  const cursor = sp.get('cursor')
  const format = sp.get('format')

  try {
    let query = supabase()
      .from('render_versions')
      .select(
        'id, job_id, memory_id, version, format, style, aspect_ratio, output_url, export_urls, duration_s, file_size_b, status, created_at, expires_at',
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (memoryId) query = query.eq('memory_id', memoryId)
    if (cursor) query = query.lt('created_at', cursor)
    if (format) query = query.eq('format', format)

    const { data, error } = await query
    if (error) throw error

    const nextCursor = data && data.length === limit ? data[data.length - 1].created_at : null
    return NextResponse.json({ versions: data ?? [], nextCursor })
  } catch (err) {
    Sentry.captureException(err)
    return NextResponse.json({ error: 'Failed to fetch render history' }, { status: 500 })
  }
}
