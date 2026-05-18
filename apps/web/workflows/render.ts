/* eslint-disable */
import { FatalError, RetryableError } from 'workflow'

const log = (jobId: string, step: string, msg: string) =>
  console.log(JSON.stringify({ ts: new Date().toISOString(), jobId, step, msg }))

// ------------------------------------------------------------------
// Step functions — "use step" gives full Node.js access + auto-retry
// ------------------------------------------------------------------

interface RenderJob {
  id: string
  memory_id: string
  format: string
  style: string
  aspect_ratio: string
}

async function fetchJob(jobId: string): Promise<RenderJob> {
  'use step'
  log(jobId, 'fetchJob', 'start')
  const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/render_jobs?id=eq.${jobId}&select=*`
  const res = await fetch(url, {
    headers: {
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
    },
  })
  if (!res.ok) throw new RetryableError(`Supabase error: ${res.status}`)
  const rows = (await res.json()) as RenderJob[]
  const job = rows[0]
  if (!job) throw new FatalError(`Job ${jobId} not found`)
  log(jobId, 'fetchJob', `done format=${job.format} style=${job.style}`)
  return job
}

interface SceneRow {
  scene_index: number
  image_url: string
  duration_seconds: number
}

async function fetchScenes(jobId: string, memoryId: string): Promise<SceneRow[]> {
  'use step'
  log(jobId, 'fetchScenes', `start memoryId=${memoryId}`)
  const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/scenes?memory_id=eq.${memoryId}&order=scene_index&select=scene_index,image_url,duration_seconds`
  const res = await fetch(url, {
    headers: {
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
    },
  })
  if (!res.ok) throw new RetryableError(`Supabase scenes error: ${res.status}`)
  const scenes = (await res.json()) as SceneRow[]
  log(jobId, 'fetchScenes', `done count=${scenes.length}`)
  return scenes
}

async function generateNarration(
  jobId: string,
  memoryId: string,
): Promise<{ script: string; lines: string[] }> {
  'use step'
  log(jobId, 'generateNarration', 'start')
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/generate-narration`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ memoryId }),
    },
  )
  if (!res.ok) throw new RetryableError(`Narration generation failed: ${res.status}`)
  const result = (await res.json()) as { script: string; lines: string[] }
  log(jobId, 'generateNarration', `done lines=${result.lines.length}`)
  return result
}

interface AudioResult {
  audioUrls: Record<number, string>
  musicUrl?: string
}

async function synthesizeAudio(
  jobId: string,
  script: { script: string; lines: string[] },
): Promise<AudioResult> {
  'use step'
  log(jobId, 'synthesizeAudio', 'start')
  const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/synthesize-audio`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ jobId, script }),
  })
  if (res.status === 429) throw new RetryableError('ElevenLabs rate limited', { retryAfter: '30s' })
  if (!res.ok) throw new RetryableError(`Audio synthesis failed: ${res.status}`)
  const result = (await res.json()) as AudioResult
  log(jobId, 'synthesizeAudio', `done hasMusic=${!!result.musicUrl}`)
  return result
}

interface RenderResult {
  outputPath: string
  durationSeconds: number
  fileSizeBytes: number
}

async function runFFmpegRender(
  jobId: string,
  scenes: SceneRow[],
  audio: AudioResult,
): Promise<RenderResult> {
  'use step'
  log(jobId, 'runFFmpegRender', `start scenes=${scenes.length}`)
  const { renderMovieTrailer } = await import('@memory-cinema/render-worker')
  const result = await renderMovieTrailer({
    scenes: scenes.map((s) => ({
      sceneIndex: s.scene_index,
      imageUrl: s.image_url,
      durationSeconds: s.duration_seconds,
      narrationAudioUrl: audio.audioUrls[s.scene_index],
    })),
    musicUrl: audio.musicUrl,
    outputKey: jobId,
  })
  log(
    jobId,
    'runFFmpegRender',
    `done duration=${result.durationSeconds}s size=${result.fileSizeBytes}b`,
  )
  return result
}

async function uploadToR2(jobId: string, outputPath: string): Promise<string> {
  'use step'
  log(jobId, 'uploadToR2', `start path=${outputPath}`)
  const { uploadRenderToR2 } = await import('@memory-cinema/storage')
  const url = (await uploadRenderToR2(outputPath, jobId)) as string
  log(jobId, 'uploadToR2', `done url=${url}`)
  return url
}

async function updateProgress(
  jobId: string,
  progress: number,
  currentStep: string,
  status = 'processing',
  outputUrl?: string,
): Promise<void> {
  'use step'
  log(jobId, 'updateProgress', `${progress}% — ${currentStep}`)
  await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/render_jobs?id=eq.${jobId}`, {
    method: 'PATCH',
    headers: {
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      status,
      progress,
      current_step: currentStep,
      ...(outputUrl ? { output_url: outputUrl } : {}),
      updated_at: new Date().toISOString(),
    }),
  })
}

// ------------------------------------------------------------------
// Workflow orchestrator — "use workflow" runs in sandboxed VM;
// only calls step functions, no direct I/O
// ------------------------------------------------------------------

export async function renderWorkflow(jobId: string): Promise<{ outputUrl: string }> {
  'use workflow'
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      jobId,
      workflow: 'renderWorkflow',
      msg: 'start',
    }),
  )

  const job = await fetchJob(jobId)
  await updateProgress(jobId, 5, 'Fetching scenes')

  const scenes = await fetchScenes(jobId, job.memory_id)
  await updateProgress(jobId, 10, 'Generating narration')

  const narration = await generateNarration(jobId, job.memory_id)
  await updateProgress(jobId, 30, 'Synthesizing audio')

  const audio = await synthesizeAudio(jobId, narration)
  await updateProgress(jobId, 50, 'Rendering video')

  const renderResult = await runFFmpegRender(jobId, scenes, audio)
  await updateProgress(jobId, 80, 'Uploading to CDN')

  const outputUrl = await uploadToR2(jobId, renderResult.outputPath)
  await updateProgress(jobId, 100, 'Complete', 'completed', outputUrl)

  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      jobId,
      workflow: 'renderWorkflow',
      msg: 'done',
      outputUrl,
    }),
  )
  return { outputUrl }
}
