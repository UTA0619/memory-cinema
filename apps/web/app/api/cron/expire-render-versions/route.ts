import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

const log = (msg: string, data?: Record<string, unknown>) =>
  console.log(JSON.stringify({ ts: new Date().toISOString(), cron: 'expire-render-versions', msg, ...data }))

function supabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

/**
 * GET /api/cron/expire-render-versions
 *
 * Cron job: runs daily at 02:00 UTC via vercel.json crons config.
 * Deletes render_versions rows past their expires_at date.
 * R2 asset cleanup is triggered via the Supabase Edge Function.
 */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const db = supabase()
    const now = new Date().toISOString()

    // Fetch expired versions before deleting (need IDs for R2 cleanup)
    const { data: expired, error: fetchError } = await db
      .from('render_versions')
      .select('id, output_url')
      .lt('expires_at', now)
      .not('expires_at', 'is', null)
      .limit(500)

    if (fetchError) throw fetchError

    if (!expired || expired.length === 0) {
      log('no expired versions')
      return NextResponse.json({ deleted: 0 })
    }

    log('expiring versions', { count: expired.length })

    // Delete rows
    const ids = expired.map((v) => v.id)
    const { error: deleteError } = await db.from('render_versions').delete().in('id', ids)
    if (deleteError) throw deleteError

    // Trigger R2 cleanup (fire-and-forget)
    await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/delete-render-assets-batch`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ versionIds: ids }),
      },
    ).catch(() => undefined)

    log('expire complete', { count: ids.length })
    return NextResponse.json({ deleted: ids.length })
  } catch (err) {
    Sentry.captureException(err)
    return NextResponse.json({ error: 'Expire cron failed' }, { status: 500 })
  }
}
