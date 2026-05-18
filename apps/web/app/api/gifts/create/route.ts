/* eslint-disable */
/**
 * POST /api/gifts/create
 * Creates a scheduled gift delivery for a completed render.
 *
 * Body: { renderJobId, recipientEmail, message?, deliverAt? }
 * Auth required. Sender must own the render job.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

interface GiftCreateBody {
  renderJobId?: string
  recipientEmail?: string
  message?: string
  /** ISO 8601 timestamp; defaults to now */
  deliverAt?: string
}

export async function POST(request: NextRequest) {
  try {
    // ── Auth ────────────────────────────────────────────────────────────────
    const authHeader = request.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(authHeader.slice(7))

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // ── Parse body ────────────────────────────────────────────────────────────
    const body: GiftCreateBody = await request.json()
    const { renderJobId, recipientEmail, message, deliverAt } = body

    if (!renderJobId || !recipientEmail) {
      return NextResponse.json(
        { error: 'renderJobId and recipientEmail are required' },
        { status: 422 },
      )
    }

    // Basic email validation
    if (!recipientEmail.includes('@')) {
      return NextResponse.json({ error: 'Invalid recipientEmail' }, { status: 422 })
    }

    // ── Verify job ownership and completion ────────────────────────────────────
    const { data: job, error: jobError } = await supabase
      .from('render_jobs')
      .select('id, user_id, status')
      .eq('id', renderJobId)
      .single()

    if (jobError || !job) {
      return NextResponse.json({ error: 'Render job not found' }, { status: 404 })
    }

    if (job.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    if (job.status !== 'complete') {
      return NextResponse.json({ error: 'Render job is not complete' }, { status: 422 })
    }

    // ── Insert gift ────────────────────────────────────────────────────────────
    const { data: gift, error: insertError } = await supabase
      .from('gift_deliveries')
      .insert({
        sender_id: user.id,
        recipient_email: recipientEmail,
        render_job_id: renderJobId,
        message: message ?? null,
        deliver_at: deliverAt ? new Date(deliverAt).toISOString() : new Date().toISOString(),
        status: 'pending',
      })
      .select('id, deliver_at, status')
      .single()

    if (insertError || !gift) {
      Sentry.captureException(insertError, { extra: { renderJobId, userId: user.id } })
      console.error(
        JSON.stringify({ level: 'error', msg: 'gift_insert_failed', err: insertError?.message }),
      )
      return NextResponse.json({ error: 'Failed to create gift' }, { status: 500 })
    }

    console.log(
      JSON.stringify({
        level: 'info',
        msg: 'gift_created',
        giftId: gift.id,
        renderJobId,
        recipientEmail,
        deliverAt: gift.deliver_at,
      }),
    )

    return NextResponse.json(
      { giftId: gift.id, deliverAt: gift.deliver_at, status: gift.status },
      { status: 201 },
    )
  } catch (err) {
    Sentry.captureException(err)
    console.error(JSON.stringify({ level: 'error', msg: 'gift_create_error', err: String(err) }))
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
