import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

const log = (msg: string, data?: Record<string, unknown>) =>
  console.log(JSON.stringify({ ts: new Date().toISOString(), cron: 'reveal-future-memories', msg, ...data }))

function supabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

/**
 * GET /api/cron/reveal-future-memories
 *
 * Cron job: runs every 15 minutes via vercel.json crons config.
 * Finds all active future memories whose reveal_date has passed,
 * marks them as 'revealed', and sends push notifications via the
 * Supabase Edge Function `send-reveal-notification`.
 *
 * The pg_cron job in migration 0006 handles the status update —
 * this route handles the notification fan-out.
 */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = supabase()
  const now = new Date().toISOString()

  try {
    // Find memories that need to be revealed (status still 'active', reveal_date passed)
    const { data: toReveal, error: fetchError } = await db
      .from('future_memories')
      .select('id, user_id, title, output_url, thumbnail_url')
      .eq('status', 'active')
      .lte('reveal_date', now)

    if (fetchError) throw fetchError

    if (!toReveal || toReveal.length === 0) {
      log('no memories to reveal')
      return NextResponse.json({ revealed: 0 })
    }

    log('revealing memories', { count: toReveal.length })

    // Batch update to 'revealed'
    const ids = toReveal.map((m) => m.id)
    const { error: updateError } = await db
      .from('future_memories')
      .update({ status: 'revealed', revealed_at: now })
      .in('id', ids)

    if (updateError) throw updateError

    // Send notification for each revealed memory (fire-and-forget)
    await Promise.allSettled(
      toReveal.map((memory) =>
        fetch(
          `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/send-reveal-notification`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              userId: memory.user_id,
              futureMemoryId: memory.id,
              title: memory.title,
              thumbnailUrl: memory.thumbnail_url,
              outputUrl: memory.output_url,
            }),
          },
        ),
      ),
    )

    log('reveal complete', { count: toReveal.length, ids })
    return NextResponse.json({ revealed: toReveal.length, ids })
  } catch (err) {
    Sentry.captureException(err)
    return NextResponse.json({ error: 'Reveal cron failed' }, { status: 500 })
  }
}
