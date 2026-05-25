/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { start } from 'workflow/api'
import { FatalError, RetryableError } from 'workflow'
import * as Sentry from '@sentry/nextjs'
import { renderWorkflow } from '../../../../workflows/render'

export const maxDuration = 60 // Route only starts the Workflow job; actual rendering runs durably outside this function

export async function POST(request: NextRequest) {
  const { jobId } = (await request.json()) as { jobId?: string }
  if (!jobId) return NextResponse.json({ error: 'jobId required' }, { status: 400 })

  try {
    const run = await start(renderWorkflow, [jobId])
    return NextResponse.json({ jobId, runId: run.runId }, { status: 202 })
  } catch (err) {
    Sentry.captureException(err, { tags: { jobId } })
    const message = err instanceof Error ? err.message : 'Failed to start render workflow'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// FatalError / RetryableError are workflow-internal; not exported as route fields
