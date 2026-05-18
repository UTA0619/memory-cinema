/* eslint-disable */
/**
 * GET /api/cron/deliver-gifts
 * Cron job (runs at midnight UTC: "0 0 * * *").
 * Finds pending gift_deliveries where deliver_at <= now and sends each
 * via the Supabase Edge Function send-gift-email.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

export async function GET(request: NextRequest) {
  // Verify cron secret to prevent unauthorized calls
  const cronSecret = request.headers.get('x-cron-secret')
  if (cronSecret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const now = new Date().toISOString()

  try {
    // Fetch pending gifts due for delivery
    const { data: pendingGifts, error: fetchError } = await supabase
      .from('gift_deliveries')
      .select(
        `
        id,
        sender_id,
        recipient_email,
        render_job_id,
        message,
        deliver_at
      `,
      )
      .eq('status', 'pending')
      .lte('deliver_at', now)
      .order('deliver_at', { ascending: true })
      .limit(100) // process at most 100 per cron run

    if (fetchError) {
      Sentry.captureException(fetchError)
      console.error(
        JSON.stringify({
          level: 'error',
          msg: 'deliver_gifts_fetch_failed',
          err: fetchError.message,
        }),
      )
      return NextResponse.json({ error: 'Failed to fetch pending gifts' }, { status: 500 })
    }

    if (!pendingGifts || pendingGifts.length === 0) {
      console.log(JSON.stringify({ level: 'info', msg: 'deliver_gifts_none_pending' }))
      return NextResponse.json({ delivered: 0, failed: 0 })
    }

    let delivered = 0
    let failed = 0

    for (const gift of pendingGifts) {
      try {
        // Fetch render job for the share URL
        const { data: job } = await supabase
          .from('render_jobs')
          .select('output_url, thumbnail_url, memory_id')
          .eq('id', gift.render_job_id)
          .single()

        const { data: share } = await supabase
          .from('render_shares')
          .select('share_token')
          .eq('render_job_id', gift.render_job_id)
          .maybeSingle()

        // Send via Supabase Edge Function
        const edgeFnUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/send-gift-email`
        const resp = await fetch(edgeFnUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
          },
          body: JSON.stringify({
            giftId: gift.id,
            recipientEmail: gift.recipient_email,
            senderId: gift.sender_id,
            message: gift.message,
            videoUrl: job?.output_url,
            thumbnailUrl: job?.thumbnail_url,
            shareToken: share?.share_token,
            shareUrl: share?.share_token
              ? `${process.env.NEXT_PUBLIC_APP_URL}/share/${share.share_token}`
              : null,
          }),
        })

        if (!resp.ok) {
          throw new Error(`Edge function returned ${resp.status}`)
        }

        // Mark as delivered
        await supabase
          .from('gift_deliveries')
          .update({ status: 'delivered', delivered_at: new Date().toISOString() })
          .eq('id', gift.id)

        delivered++
      } catch (err) {
        Sentry.captureException(err, { extra: { giftId: gift.id } })
        console.error(
          JSON.stringify({
            level: 'error',
            msg: 'gift_delivery_failed',
            giftId: gift.id,
            err: String(err),
          }),
        )

        // Mark as failed
        await supabase.from('gift_deliveries').update({ status: 'failed' }).eq('id', gift.id)

        failed++
      }
    }

    console.log(JSON.stringify({ level: 'info', msg: 'deliver_gifts_complete', delivered, failed }))
    return NextResponse.json({ delivered, failed })
  } catch (err) {
    Sentry.captureException(err)
    console.error(JSON.stringify({ level: 'error', msg: 'deliver_gifts_error', err: String(err) }))
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
