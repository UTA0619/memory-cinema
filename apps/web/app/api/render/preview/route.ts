/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import * as Sentry from '@sentry/nextjs'

export const maxDuration = 120

interface PreviewRequestBody {
  jobId: string
  memoryId: string
}

/**
 * POST /api/render/preview
 *
 * Triggers a lightweight 10s preview render + thumbnail extraction for a
 * render job. Returns immediately with a runId; the client polls
 * /api/render/preview/[jobId] or subscribes via Supabase Realtime for status.
 *
 * The preview is rendered without narration audio — it lets the user confirm
 * the cinematic style and scene ordering before committing to a full render.
 */
export async function POST(request: NextRequest) {
  let body: PreviewRequestBody

  try {
    body = (await request.json()) as PreviewRequestBody
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { jobId, memoryId } = body

  if (!jobId || typeof jobId !== 'string') {
    return NextResponse.json({ error: 'jobId is required' }, { status: 400 })
  }
  if (!memoryId || typeof memoryId !== 'string') {
    return NextResponse.json({ error: 'memoryId is required' }, { status: 400 })
  }

  try {
    const { start } = await import('workflow/api')
    const { previewWorkflow } = await import('../../../../workflows/preview')
    const run = await start(previewWorkflow, [jobId, memoryId])
    return NextResponse.json({ jobId, memoryId, runId: run.runId }, { status: 202 })
  } catch (err) {
    Sentry.captureException(err, { tags: { jobId, memoryId } })
    const message = err instanceof Error ? err.message : 'Failed to start preview workflow'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
