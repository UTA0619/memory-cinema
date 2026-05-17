import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { randomBytes } from 'crypto'
import * as Sentry from '@sentry/nextjs'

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
  const { data: { user }, error } = await db.auth.getUser(authHeader.replace('Bearer ', ''))
  if (error || !user) return null
  return user
}

// ------------------------------------------------------------------
// GET /api/memories/[memoryId]/collaborators
// List all collaborators on a memory (owner-only)
// ------------------------------------------------------------------

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ memoryId: string }> },
) {
  const { memoryId } = await params
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { data, error } = await supabase()
      .from('memory_collaborators')
      .select('id, collaborator_id, invite_email, role, status, created_at, accepted_at')
      .eq('memory_id', memoryId)
      .eq('owner_id', user.id)
      .order('created_at', { ascending: true })

    if (error) throw error
    return NextResponse.json({ collaborators: data ?? [] })
  } catch (err) {
    Sentry.captureException(err, { tags: { memoryId } })
    return NextResponse.json({ error: 'Failed to list collaborators' }, { status: 500 })
  }
}

// ------------------------------------------------------------------
// POST /api/memories/[memoryId]/collaborators
// Invite a collaborator by email
// ------------------------------------------------------------------

interface InviteBody {
  email: string
  role?: 'viewer' | 'contributor' | 'editor'
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ memoryId: string }> },
) {
  const { memoryId } = await params
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: InviteBody
  try {
    body = (await request.json()) as InviteBody
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { email, role = 'contributor' } = body

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Valid email is required' }, { status: 400 })
  }

  const validRoles = ['viewer', 'contributor', 'editor']
  if (!validRoles.includes(role)) {
    return NextResponse.json({ error: `role must be one of: ${validRoles.join(', ')}` }, { status: 400 })
  }

  try {
    const db = supabase()

    // Verify the user owns this memory
    const { data: memory } = await db
      .from('memories')
      .select('id')
      .eq('id', memoryId)
      .eq('user_id', user.id)
      .single()

    if (!memory) return NextResponse.json({ error: 'Memory not found' }, { status: 404 })

    // Generate a secure invite token (32 bytes = 64 hex chars)
    const inviteToken = randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days

    const { data: collab, error: insertError } = await db
      .from('memory_collaborators')
      .upsert(
        {
          memory_id: memoryId,
          owner_id: user.id,
          invite_email: email.toLowerCase(),
          invite_token: inviteToken,
          invite_expires_at: expiresAt.toISOString(),
          role,
          status: 'pending',
        },
        { onConflict: 'memory_id,invite_email' },
      )
      .select('id, invite_email, role, status, created_at')
      .single()

    if (insertError) throw insertError

    // Send invite email via Supabase Edge Function
    await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/send-collaboration-invite`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          inviteToken,
          memoryId,
          role,
          inviterName: user.user_metadata?.full_name ?? user.email,
        }),
      },
    )

    return NextResponse.json({ collaborator: collab }, { status: 201 })
  } catch (err) {
    Sentry.captureException(err, { tags: { memoryId } })
    const message = err instanceof Error ? err.message : 'Failed to create invite'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// ------------------------------------------------------------------
// DELETE /api/memories/[memoryId]/collaborators
// Revoke a collaborator by email (owner-only)
// ------------------------------------------------------------------

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ memoryId: string }> },
) {
  const { memoryId } = await params
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const sp = await Promise.resolve(new URL(request.url).searchParams)
  const email = sp.get('email')
  if (!email) return NextResponse.json({ error: 'email query param required' }, { status: 400 })

  try {
    const { error } = await supabase()
      .from('memory_collaborators')
      .update({ status: 'revoked' })
      .eq('memory_id', memoryId)
      .eq('owner_id', user.id)
      .eq('invite_email', email.toLowerCase())

    if (error) throw error
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    Sentry.captureException(err, { tags: { memoryId } })
    return NextResponse.json({ error: 'Failed to revoke collaborator' }, { status: 500 })
  }
}
