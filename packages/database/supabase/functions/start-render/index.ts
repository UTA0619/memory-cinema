import { createClient } from 'jsr:@supabase/supabase-js@2'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? ''
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

async function callFunction(name: string, body: Record<string, unknown>): Promise<void> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`${name} failed: ${res.status} ${text}`)
  }
}

async function updateJob(
  supabase: ReturnType<typeof createClient>,
  jobId: string,
  update: {
    status?: string
    progress?: number
    current_step?: string
    error_message?: string
    output_url?: string
    preview_url?: string
  },
): Promise<void> {
  await supabase
    .from('render_jobs')
    .update({ ...update, updated_at: new Date().toISOString() })
    .eq('id', jobId)
}

Deno.serve(async (req: Request) => {
  const { jobId, previewFirst = true } = (await req.json()) as {
    jobId?: string
    previewFirst?: boolean
  }

  if (!jobId) {
    return new Response(JSON.stringify({ error: 'jobId required' }), { status: 400 })
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY)

  const { data: job, error } = await supabase
    .from('render_jobs')
    .select('id, memory_id, format, style, aspect_ratio')
    .eq('id', jobId)
    .single()

  if (error ?? !job) {
    return new Response(JSON.stringify({ error: 'Job not found' }), { status: 404 })
  }

  const memoryId = job.memory_id as string
  const style = job.style as string
  const aspectRatio = (job.aspect_ratio as string) ?? '16:9'

  // Pipeline steps — each updates the job's progress via Realtime
  const steps = [
    {
      key: 'emotion_classify',
      label: 'Analyzing emotions',
      progress: 5,
      fn: () => callFunction('classify-emotion', { memoryId }),
    },
    {
      key: 'scene_decompose',
      label: 'Decomposing into scenes',
      progress: 15,
      fn: () => callFunction('decompose-scenes', { memoryId }),
    },
    {
      key: 'image_generate',
      label: 'Generating scene images',
      progress: 55,
      fn: () => callFunction('generate-scene-images', { memoryId, style, aspectRatio }),
    },
    {
      key: 'narration_generate',
      label: 'Writing narration',
      progress: 65,
      fn: () => callFunction('generate-narration', { memoryId }),
    },
    {
      key: 'audio_synthesize',
      label: 'Synthesizing voice',
      progress: 80,
      fn: () => callFunction('synthesize-audio', { memoryId }),
    },
    {
      key: 'video_compose',
      label: 'Composing video',
      progress: 95,
      fn: () => callFunction('compose-video', { jobId }),
    },
  ]

  await updateJob(supabase, jobId, { status: 'processing', progress: 0, current_step: 'starting' })

  for (const step of steps) {
    await updateJob(supabase, jobId, { current_step: step.label })

    try {
      await step.fn()
      await updateJob(supabase, jobId, { progress: step.progress })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Pipeline step failed'
      await updateJob(supabase, jobId, {
        status: 'failed',
        error_message: `${step.label}: ${message}`,
      })
      return new Response(JSON.stringify({ error: message, step: step.key }), { status: 500 })
    }
  }

  await updateJob(supabase, jobId, {
    status: 'completed',
    progress: 100,
    current_step: 'done',
  })

  return new Response(JSON.stringify({ jobId, status: 'completed' }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
