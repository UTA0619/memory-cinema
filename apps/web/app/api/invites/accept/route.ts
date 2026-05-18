/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

function supabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

/**
 * POST /api/invites/accept
 *
 * Redeems a collaboration invite token for the authenticated user.
 * Called when the user clicks the invite link in their email.
 *
 * Body: { token: string }
 */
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

  let body: { token?: string }
  try {
    body = (await request.json()) as { token?: string }
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { token } = body
  if (!token || typeof token !== 'string') {
    return NextResponse.json({ error: 'token is required' }, { status: 400 })
  }

  try {
    const { data, error } = await db.rpc('accept_collaboration_invite', {
      p_token: token,
      p_user_id: user.id,
    })

    if (error) {
      if (error.message.includes('Invalid or expired')) {
        return NextResponse.json({ error: 'Invalid or expired invite link' }, { status: 410 })
      }
      throw error
    }

    return NextResponse.json({ collaboration: data }, { status: 200 })
  } catch (err) {
    Sentry.captureException(err)
    return NextResponse.json({ error: 'Failed to accept invite' }, { status: 500 })
  }
}
