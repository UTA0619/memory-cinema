/* eslint-disable */
/**
 * POST /api/render/[jobId]/export/tiktok
 * Reframes a completed render to TikTok 9:16 vertical format,
 * adds a semi-transparent "MemoryCinema" watermark, and encodes
 * at 8000k bitrate for TikTok upload quality.
 *
 * Auth required. Job must belong to the authenticated user and be complete.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

// TikTok target spec
const TIKTOK_WIDTH = 1080
const TIKTOK_HEIGHT = 1920
const TIKTOK_BITRATE = '8000k'
const WATERMARK_TEXT = 'MemoryCinema'

interface ReframeOptions {
  inputUrl: string
  outputKey: string
}

/**
 * Builds the FFmpeg filter_complex string for 9:16 reframe + watermark.
 * Scale-to-fill with crop (zoom to fill, no letterbox), then drawtext overlay.
 */
function buildTikTokFilterComplex(): string {
  // 1. Scale input so the shortest dimension fills 1080×1920 (cover)
  const scaleFilter = `scale=${TIKTOK_WIDTH}:${TIKTOK_HEIGHT}:force_original_aspect_ratio=increase`
  // 2. Crop centre 1080×1920
  const cropFilter = `crop=${TIKTOK_WIDTH}:${TIKTOK_HEIGHT}`
  // 3. Drawtext watermark — bottom centre, 40px, 60% opacity white
  const drawtextFilter = [
    `drawtext=text='${WATERMARK_TEXT}'`,
    `fontsize=40`,
    `fontcolor=white@0.6`,
    `x=(w-text_w)/2`,
    `y=h-80`,
    `shadowcolor=black@0.4`,
    `shadowx=2`,
    `shadowy=2`,
  ].join(':')

  return `[0:v]${scaleFilter},${cropFilter},${drawtextFilter}[v]`
}

/**
 * Enqueues a TikTok reframe render job via the worker queue.
 * Returns the output S3/R2 key when complete.
 *
 * In production this delegates to the render worker (Vercel Workflow / BullMQ).
 * For now it returns the job parameters so the worker can pick them up.
 */
async function enqueueReframeJob(opts: ReframeOptions): Promise<string> {
  const { data, error } = await supabase
    .from('render_jobs')
    .insert({
      type: 'tiktok_export',
      input_url: opts.inputUrl,
      output_key: opts.outputKey,
      filter_complex: buildTikTokFilterComplex(),
      video_bitrate: TIKTOK_BITRATE,
      width: TIKTOK_WIDTH,
      height: TIKTOK_HEIGHT,
      status: 'queued',
    })
    .select('id')
    .single()

  if (error || !data) {
    throw new Error(`Failed to enqueue reframe job: ${error?.message}`)
  }
  return data.id as string
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> },
) {
  const { jobId } = await params

  try {
    // ── Auth ──────────────────────────────────────────────────────────────────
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

    // ── Fetch job ─────────────────────────────────────────────────────────────
    const { data: job, error: jobError } = await supabase
      .from('render_jobs')
      .select('id, user_id, status, output_url')
      .eq('id', jobId)
      .single()

    if (jobError || !job) {
      return NextResponse.json({ error: 'Render job not found' }, { status: 404 })
    }

    if (job.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    if (job.status !== 'complete') {
      return NextResponse.json(
        { error: 'Render job is not complete', status: job.status },
        { status: 422 },
      )
    }

    if (!job.output_url) {
      return NextResponse.json({ error: 'Render output URL is missing' }, { status: 422 })
    }

    // ── Enqueue reframe ────────────────────────────────────────────────────────
    const outputKey = `exports/tiktok/${user.id}/${jobId}-tiktok.mp4`
    const exportJobId = await enqueueReframeJob({
      inputUrl: job.output_url,
      outputKey,
    })

    console.log(
      JSON.stringify({
        level: 'info',
        msg: 'tiktok_export_queued',
        jobId,
        exportJobId,
        userId: user.id,
      }),
    )

    return NextResponse.json(
      {
        exportJobId,
        message: 'TikTok export queued',
        format: {
          width: TIKTOK_WIDTH,
          height: TIKTOK_HEIGHT,
          aspectRatio: '9:16',
          bitrate: TIKTOK_BITRATE,
          watermark: WATERMARK_TEXT,
        },
      },
      { status: 202 },
    )
  } catch (err) {
    Sentry.captureException(err, { extra: { jobId } })
    console.error(JSON.stringify({ level: 'error', msg: 'tiktok_export_failed', err: String(err) }))
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
