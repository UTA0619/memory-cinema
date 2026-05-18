/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

/**
 * Issue #135 – Announcement System (web API side)
 * GET /api/announcements – returns active announcements for the current user
 */

function supabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

// GET /api/announcements
export async function GET(request: NextRequest) {
  const db = supabase()

  // Optionally filter by authenticated user's plan for audience targeting
  const authHeader = request.headers.get('authorization')
  let userPlan: string | null = null

  if (authHeader?.startsWith('Bearer ')) {
    const {
      data: { user },
    } = await db.auth.getUser(authHeader.replace('Bearer ', ''))
    if (user) {
      const { data: profile } = await db
        .from('profiles')
        .select('plan')
        .eq('id', user.id)
        .maybeSingle()
      userPlan = profile?.plan ?? 'free'
    }
  }

  const now = new Date().toISOString()

  let query = db
    .from('announcements')
    .select('id, title, body, type, audience, created_at, expires_at')
    .eq('active', true)
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .order('created_at', { ascending: false })
    .limit(5)

  // Audience targeting: 'all', 'free', 'pro', 'family', 'lifetime'
  if (userPlan) {
    query = query.in('audience', ['all', userPlan])
  } else {
    query = query.eq('audience', 'all')
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ announcements: data ?? [] })
}
