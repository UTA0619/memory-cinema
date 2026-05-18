/* eslint-disable */
/**
 * GET /api/cron/anniversary-shares
 * Cron job runs nightly at 11pm UTC: "0 23 * * *"
 * Finds memories whose date anniversary matches today (1y, 2y, 5y, 10y milestones)
 * and sends a share notification to the memory's owner.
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

/** Anniversary milestones in years */
const MILESTONE_YEARS = [1, 2, 5, 10] as const

type Milestone = (typeof MILESTONE_YEARS)[number]

/** Returns the date string (YYYY-MM-DD) for today minus N years */
function dateMinusYears(years: Milestone): string {
  const d = new Date()
  d.setFullYear(d.getFullYear() - years)
  // Zero-pad month and day
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

interface AnniversaryMemory {
  id: string
  user_id: string
  title: string
  date: string
  milestoneYears: Milestone
}

export async function GET(request: NextRequest) {
  // Verify cron secret
  const cronSecret = request.headers.get('x-cron-secret')
  if (cronSecret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const today = new Date()
    const todayMMDD = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

    // Find all memories whose date matches today's MM-DD for each milestone year
    const anniversaryMemories: AnniversaryMemory[] = []

    for (const years of MILESTONE_YEARS) {
      const targetDate = dateMinusYears(years)

      const { data: memories, error } = await supabase
        .from('memories')
        .select('id, user_id, title, date')
        .eq('date', targetDate)
        .eq('status', 'processed')

      if (error) {
        console.error(
          JSON.stringify({
            level: 'error',
            msg: 'anniversary_fetch_failed',
            years,
            err: error.message,
          }),
        )
        continue
      }

      for (const m of memories ?? []) {
        anniversaryMemories.push({ ...m, milestoneYears: years })
      }
    }

    if (anniversaryMemories.length === 0) {
      console.log(
        JSON.stringify({ level: 'info', msg: 'anniversary_shares_none', date: todayMMDD }),
      )
      return NextResponse.json({ notified: 0, skipped: 0 })
    }

    let notified = 0
    let skipped = 0

    for (const memory of anniversaryMemories) {
      try {
        // Check if a share already exists for any render job of this memory
        const { data: existingShare } = await supabase
          .from('render_shares')
          .select('share_token')
          .eq('render_job_id', supabase.rpc as never)
          .maybeSingle()

        // Find a completed render for this memory
        const { data: renderJob } = await supabase
          .from('render_jobs')
          .select('id, output_url, thumbnail_url')
          .eq('memory_id', memory.id)
          .eq('status', 'complete')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()

        if (!renderJob) {
          console.log(
            JSON.stringify({ level: 'info', msg: 'anniversary_no_render', memoryId: memory.id }),
          )
          skipped++
          continue
        }

        // Get or create a share token
        let shareToken: string | null = null
        const { data: existingRenderShare } = await supabase
          .from('render_shares')
          .select('share_token')
          .eq('render_job_id', renderJob.id)
          .maybeSingle()

        if (existingRenderShare?.share_token) {
          shareToken = existingRenderShare.share_token
        } else {
          // Create a new share
          const { nanoid } = await import('nanoid')
          shareToken = nanoid(12)
          await supabase.from('render_shares').insert({
            render_job_id: renderJob.id,
            user_id: memory.user_id,
            share_token: shareToken,
            video_url: renderJob.output_url,
            thumbnail_url: renderJob.thumbnail_url,
            memory_title: memory.title,
            event_tags: [],
          })
        }

        const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL}/share/${shareToken}`
        const milestoneLabel = `${memory.milestoneYears} year${memory.milestoneYears > 1 ? 's' : ''}`

        // Send notification via Supabase Edge Function
        const notifResp = await fetch(
          `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/send-anniversary-notification`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
            },
            body: JSON.stringify({
              userId: memory.user_id,
              memoryTitle: memory.title,
              milestoneYears: memory.milestoneYears,
              milestoneLabel,
              shareUrl,
              memoryDate: memory.date,
            }),
          },
        )

        if (!notifResp.ok) {
          throw new Error(`Notification function returned ${notifResp.status}`)
        }

        console.log(
          JSON.stringify({
            level: 'info',
            msg: 'anniversary_notified',
            memoryId: memory.id,
            userId: memory.user_id,
            milestoneYears: memory.milestoneYears,
            shareToken,
          }),
        )
        notified++
      } catch (err) {
        Sentry.captureException(err, { extra: { memoryId: memory.id } })
        console.error(
          JSON.stringify({
            level: 'error',
            msg: 'anniversary_notify_failed',
            memoryId: memory.id,
            err: String(err),
          }),
        )
        skipped++
      }
    }

    return NextResponse.json({ notified, skipped, total: anniversaryMemories.length })
  } catch (err) {
    Sentry.captureException(err)
    console.error(
      JSON.stringify({ level: 'error', msg: 'anniversary_cron_error', err: String(err) }),
    )
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
