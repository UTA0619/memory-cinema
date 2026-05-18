/* eslint-disable */
import { FatalError, RetryableError } from 'workflow'

const log = (jobId: string, step: string, msg: string) =>
  console.log(JSON.stringify({ ts: new Date().toISOString(), jobId, step, msg }))

// ------------------------------------------------------------------
// Shared types
// ------------------------------------------------------------------

interface PreviewScene {
  scene_index: number
  image_url: string
}

interface PreviewJobRow {
  id: string
  memory_id: string
  format: string
  style: string
}

interface PreviewAssets {
  previewUrl: string
  thumbnailUrl: string
  durationSeconds: number
}

// ------------------------------------------------------------------
// Step functions
// ------------------------------------------------------------------

async function fetchPreviewJob(jobId: string): Promise<PreviewJobRow> {
  'use step'
  log(jobId, 'fetchPreviewJob', 'start')
  const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/render_jobs?id=eq.${jobId}&select=id,memory_id,format,style`
  const res = await fetch(url, {
    headers: {
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
    },
  })
  if (!res.ok) throw new RetryableError(`Supabase error: ${res.status}`)
  const rows = (await res.json()) as PreviewJobRow[]
  const job = rows[0]
  if (!job) throw new FatalError(`Job ${jobId} not found`)
  log(jobId, 'fetchPreviewJob', `done memoryId=${job.memory_id}`)
  return job
}

async function fetchPreviewScenes(jobId: string, memoryId: string): Promise<PreviewScene[]> {
  'use step'
  log(jobId, 'fetchPreviewScenes', `start memoryId=${memoryId}`)
  const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/scenes?memory_id=eq.${memoryId}&order=scene_index&select=scene_index,image_url&limit=5`
  const res = await fetch(url, {
    headers: {
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
    },
  })
  if (!res.ok) throw new RetryableError(`Supabase scenes error: ${res.status}`)
  const scenes = (await res.json()) as PreviewScene[]
  if (scenes.length === 0) throw new FatalError(`No scenes found for memory ${memoryId}`)
  log(jobId, 'fetchPreviewScenes', `done count=${scenes.length}`)
  return scenes
}

async function generatePreviewRender(
  jobId: string,
  scenes: PreviewScene[],
): Promise<{ previewPath: string; thumbnailPath: string }> {
  'use step'
  log(jobId, 'generatePreviewRender', `start scenes=${scenes.length}`)
  const { renderPreview } = await import('@memory-cinema/render-worker')
  const result = await renderPreview({
    scenes: scenes.map((s) => ({ sceneIndex: s.scene_index, imageUrl: s.image_url })),
    outputKey: jobId,
    previewDurationSeconds: 10,
  })
  log(jobId, 'generatePreviewRender', `done size=${result.fileSizeBytes}b`)
  return { previewPath: result.previewPath, thumbnailPath: result.thumbnailPath }
}

async function uploadPreviewAssets(
  jobId: string,
  previewPath: string,
  thumbnailPath: string,
): Promise<PreviewAssets> {
  'use step'
  log(jobId, 'uploadPreviewAssets', 'start')
  const { uploadRenderToR2 } = await import('@memory-cinema/storage')
  const [previewUrl, thumbnailUrl] = await Promise.all([
    uploadRenderToR2(previewPath, `${jobId}/preview`) as Promise<string>,
    uploadRenderToR2(thumbnailPath, `${jobId}/thumbnail`) as Promise<string>,
  ])
  log(jobId, 'uploadPreviewAssets', `done previewUrl=${previewUrl}`)
  return { previewUrl, thumbnailUrl, durationSeconds: 10 }
}

async function savePreviewToJob(jobId: string, assets: PreviewAssets): Promise<void> {
  'use step'
  log(jobId, 'savePreviewToJob', 'start')
  await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/render_jobs?id=eq.${jobId}`, {
    method: 'PATCH',
    headers: {
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      preview_url: assets.previewUrl,
      thumbnail_url: assets.thumbnailUrl,
      preview_status: 'ready',
      updated_at: new Date().toISOString(),
    }),
  })
  log(jobId, 'savePreviewToJob', 'done')
}

// ------------------------------------------------------------------
// Workflow orchestrator
// ------------------------------------------------------------------

export async function previewWorkflow(
  jobId: string,
  memoryId: string,
): Promise<{ previewUrl: string; thumbnailUrl: string }> {
  'use workflow'
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      jobId,
      workflow: 'previewWorkflow',
      msg: 'start',
    }),
  )

  const job = await fetchPreviewJob(jobId)
  const scenes = await fetchPreviewScenes(jobId, job.memory_id ?? memoryId)
  const { previewPath, thumbnailPath } = await generatePreviewRender(jobId, scenes)
  const assets = await uploadPreviewAssets(jobId, previewPath, thumbnailPath)
  await savePreviewToJob(jobId, assets)

  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      jobId,
      workflow: 'previewWorkflow',
      msg: 'done',
      previewUrl: assets.previewUrl,
    }),
  )
  return { previewUrl: assets.previewUrl, thumbnailUrl: assets.thumbnailUrl }
}
