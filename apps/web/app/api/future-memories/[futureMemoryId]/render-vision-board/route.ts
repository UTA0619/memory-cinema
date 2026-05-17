import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

const log = (msg: string, data?: Record<string, unknown>) =>
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      route: 'future-memories/render-vision-board',
      msg,
      ...data,
    }),
  )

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
  const {
    data: { user },
    error,
  } = await db.auth.getUser(authHeader.replace('Bearer ', ''))
  if (error || !user) return null
  return user
}

/**
 * POST /api/future-memories/[futureMemoryId]/render-vision-board
 *
 * Kicks off a Ken Burns cinematic trailer render from the vision board images
 * attached to a future memory.
 *
 * Body:
 * {
 *   images: Array<{ url: string; caption?: string; durationSeconds?: number }>  // 1-9
 *   title?: string
 *   tagline?: string
 *   musicMood?: 'inspirational' | 'dramatic' | 'serene' | 'energetic'
 * }
 *
 * Returns: VisionBoardTrailerResult (status: 'queued', outputUrl: null initially)
 *
 * Poll GET .../render-vision-board?jobId=<id> to check progress.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ futureMemoryId: string }> },
) {
  const { futureMemoryId } = await params
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const db = supabase()
    const body = (await request.json()) as {
      images: Array<{ url: string; caption?: string; durationSeconds?: number }>
      title?: string
      tagline?: string
      musicMood?: 'inspirational' | 'dramatic' | 'serene' | 'energetic'
    }

    if (!Array.isArray(body.images) || body.images.length === 0) {
      return NextResponse.json(
        { error: 'At least one image is required' },
        { status: 400 },
      )
    }
    if (body.images.length > 9) {
      return NextResponse.json(
        { error: 'Maximum 9 images are supported for vision board trailers' },
        { status: 400 },
      )
    }

    // Verify future memory ownership
    const { data: memory } = await db
      .from('future_memories')
      .select('id, title')
      .eq('id', futureMemoryId)
      .eq('user_id', user.id)
      .single()

    if (!memory) {
      return NextResponse.json({ error: 'Future memory not found' }, { status: 404 })
    }

    log('starting vision board render', {
      futureMemoryId,
      imageCount: body.images.length,
      musicMood: body.musicMood,
    })

    const { renderVisionBoardTrailer } = await import(
      '../../../../../../../../../services/render-worker/src/vision-board'
    )

    const result = await renderVisionBoardTrailer({
      futureMemoryId,
      images: body.images,
      title: body.title ?? memory.title,
      tagline: body.tagline,
      musicMood: body.musicMood,
    })

    // Persist the render job reference on the future memory
    await db
      .from('future_memories')
      .update({
        vision_board_render_job_id: result.jobId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', futureMemoryId)

    log('vision board render queued', { futureMemoryId, jobId: result.jobId })

    return NextResponse.json(result, { status: 202 })
  } catch (err) {
    Sentry.captureException(err, { tags: { futureMemoryId } })
    const message = err instanceof Error ? err.message : 'Failed to start vision board render'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

/**
 * GET /api/future-memories/[futureMemoryId]/render-vision-board?jobId=<id>
 *
 * Polls the render queue for status of a vision board trailer job.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ futureMemoryId: string }> },
) {
  const { futureMemoryId } = await params
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const jobId = request.nextUrl.searchParams.get('jobId')
  if (!jobId) {
    return NextResponse.json({ error: 'jobId query parameter is required' }, { status: 400 })
  }

  try {
    const { getVisionBoardRenderStatus } = await import(
      '../../../../../../../../../services/render-worker/src/vision-board'
    )

    const status = await getVisionBoardRenderStatus(jobId)
    log('vision board render status', { futureMemoryId, jobId, status: status.status })

    // If complete, persist outputUrl
    if (status.status === 'complete' && status.outputUrl) {
      const db = supabase()
      await db
        .from('future_memories')
        .update({
          vision_board_video_url: status.outputUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('id', futureMemoryId)
        .eq('user_id', user.id)
    }

    return NextResponse.json(status)
  } catch (err) {
    Sentry.captureException(err, { tags: { futureMemoryId, jobId } })
    const message = err instanceof Error ? err.message : 'Failed to get render status'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
