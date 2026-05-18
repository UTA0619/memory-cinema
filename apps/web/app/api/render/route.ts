/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import * as Sentry from '@sentry/nextjs'
import { CreateRenderJobSchema } from '@memory-cinema/ai-engine/render'

export const maxDuration = 30

export async function POST(request: NextRequest) {
  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cs) => {
          for (const { name, value, options } of cs) cookieStore.set(name, value, options)
        },
      },
    },
  )

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError ?? !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = CreateRenderJobSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten() },
      { status: 422 },
    )
  }

  // Verify the memory belongs to the requesting user
  const { data: memory, error: memErr } = await supabase
    .from('memories')
    .select('id, status')
    .eq('id', parsed.data.memoryId)
    .eq('user_id', user.id)
    .single()

  if (memErr ?? !memory) {
    return NextResponse.json({ error: 'Memory not found' }, { status: 404 })
  }

  // Create the render job record
  const { data: job, error: jobErr } = await supabase
    .from('render_jobs')
    .insert({
      user_id: user.id,
      memory_id: parsed.data.memoryId,
      format: parsed.data.format,
      style: parsed.data.style,
      aspect_ratio: parsed.data.aspectRatio,
      status: 'queued',
      progress: 0,
      current_step: 'queued',
    })
    .select('id, status, progress, created_at')
    .single()

  if (jobErr ?? !job) {
    Sentry.captureException(jobErr, { user: { id: user.id } })
    return NextResponse.json({ error: 'Failed to create render job' }, { status: 500 })
  }

  // Trigger the render pipeline via Supabase Edge Function (fire-and-forget)
  void fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/start-render`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ jobId: job.id, previewFirst: parsed.data.previewFirst }),
  }).catch((err: unknown) => Sentry.captureException(err))

  return NextResponse.json(job, { status: 201 })
}

export async function GET(request: NextRequest) {
  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cs) => {
          for (const { name, value, options } of cs) cookieStore.set(name, value, options)
        },
      },
    },
  )

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError ?? !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const memoryId = searchParams.get('memoryId')
  const limit = Math.min(Number(searchParams.get('limit') ?? '20'), 100)

  let query = supabase
    .from('render_jobs')
    .select(
      'id, memory_id, format, style, status, progress, current_step, output_url, preview_url, created_at, updated_at',
    )
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (memoryId) query = query.eq('memory_id', memoryId)

  const { data, error } = await query
  if (error) {
    Sentry.captureException(new Error(error.message), { user: { id: user.id } })
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ jobs: data })
}
