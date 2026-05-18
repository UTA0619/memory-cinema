/**
 * Vision Board → Cinematic Trailer Renderer
 *
 * Takes up to 9 vision board images and renders them as a Ken Burns
 * cinematic trailer using Remotion.  Each image gets a custom
 * pan/zoom animation, an optional caption overlay, and background music.
 *
 * The render is orchestrated via Remotion Lambda (or local Remotion CLI
 * in development) and the output MP4 URL is returned.
 */

import { randomBytes } from 'crypto'

// ------------------------------------------------------------------
// Types
// ------------------------------------------------------------------

export interface VisionBoardImage {
  /** Publicly accessible URL for the source image */
  url: string
  /** Optional caption displayed as an overlay */
  caption?: string
  /** Duration this image occupies in the trailer (default: 4s) */
  durationSeconds?: number
}

export interface KenBurnsEffect {
  /** Starting zoom level, e.g. 1.0 = original size */
  startScale: number
  /** Ending zoom level */
  endScale: number
  /** Starting X offset as fraction of width, e.g. 0 = centre */
  startX: number
  startY: number
  endX: number
  endY: number
}

export interface VisionBoardScene {
  image: VisionBoardImage
  kenBurns: KenBurnsEffect
  /** 0-based scene index */
  index: number
}

export interface VisionBoardTrailerInput {
  futureMemoryId: string
  /** 1–9 images */
  images: VisionBoardImage[]
  /** Overall trailer title shown at the start (optional) */
  title?: string
  /** Closing tagline shown at the end (optional) */
  tagline?: string
  /** Cinematic music mood (default: 'inspirational') */
  musicMood?: 'inspirational' | 'dramatic' | 'serene' | 'energetic'
  /** Output video dimensions (default: 1920x1080) */
  width?: number
  height?: number
  /** Frames per second (default: 30) */
  fps?: number
}

export interface VisionBoardTrailerResult {
  /** Render job identifier */
  jobId: string
  /** Estimated total duration in seconds */
  totalDurationSeconds: number
  /** Scene breakdown for debugging / preview */
  scenes: VisionBoardScene[]
  /** Output video URL (populated when render completes) */
  outputUrl: string | null
  /** Render status */
  status: 'queued' | 'rendering' | 'complete' | 'failed'
  startedAt: string
}

// ------------------------------------------------------------------
// Ken Burns effect generator
// ------------------------------------------------------------------

const KEN_BURNS_PRESETS: KenBurnsEffect[] = [
  // Zoom in, drift right
  { startScale: 1.0, endScale: 1.25, startX: 0, startY: 0, endX: 0.05, endY: 0 },
  // Zoom in, drift left
  { startScale: 1.0, endScale: 1.2, startX: 0.05, startY: 0, endX: 0, endY: 0 },
  // Zoom in, drift up-right
  { startScale: 1.1, endScale: 1.3, startX: -0.03, startY: 0.03, endX: 0.03, endY: -0.03 },
  // Slow zoom out, drift down
  { startScale: 1.3, endScale: 1.05, startX: 0, startY: -0.05, endX: 0, endY: 0.05 },
  // Zoom in, pan across
  { startScale: 1.0, endScale: 1.15, startX: -0.08, startY: 0, endX: 0.08, endY: 0 },
  // Static zoom in
  { startScale: 1.0, endScale: 1.2, startX: 0, startY: 0, endX: 0, endY: 0 },
  // Zoom out with upward drift
  { startScale: 1.25, endScale: 1.0, startX: 0, startY: 0.06, endX: 0, endY: -0.02 },
  // Diagonal drift
  { startScale: 1.05, endScale: 1.25, startX: -0.05, startY: -0.05, endX: 0.05, endY: 0.05 },
  // Gentle float
  { startScale: 1.1, endScale: 1.2, startX: 0, startY: 0.02, endX: 0, endY: -0.02 },
]

function getKenBurnsEffect(index: number): KenBurnsEffect {
  return KEN_BURNS_PRESETS[index % KEN_BURNS_PRESETS.length]
}

// ------------------------------------------------------------------
// Remotion render helpers
// ------------------------------------------------------------------

interface RemotionRenderParams {
  composition: string
  inputProps: Record<string, unknown>
  outputBucket: string
  outputKey: string
  width: number
  height: number
  fps: number
  durationInFrames: number
}

async function queueRemotionRender(params: RemotionRenderParams): Promise<string> {
  // In production this calls @remotion/lambda renderMediaOnLambda.
  // Here we enqueue a render job via the render-worker queue and return
  // the job ID immediately so the caller can poll for status.
  const renderQueueUrl = process.env.RENDER_QUEUE_URL
  if (!renderQueueUrl) {
    // Development fallback — return a stub job ID
    return `local-${randomBytes(8).toString('hex')}`
  }

  const res = await fetch(renderQueueUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'vision-board-trailer',
      params,
      enqueuedAt: new Date().toISOString(),
    }),
  })

  if (!res.ok) throw new Error(`Render queue error: ${res.status}`)
  const data = (await res.json()) as { jobId: string }
  return data.jobId
}

// ------------------------------------------------------------------
// Public API
// ------------------------------------------------------------------

export async function renderVisionBoardTrailer(
  input: VisionBoardTrailerInput,
): Promise<VisionBoardTrailerResult> {
  if (!input.images.length || input.images.length > 9) {
    throw new Error('Vision board requires 1-9 images')
  }

  const width = input.width ?? 1920
  const height = input.height ?? 1080
  const fps = input.fps ?? 30
  const musicMood = input.musicMood ?? 'inspirational'

  // Build scenes with Ken Burns assignments
  const scenes: VisionBoardScene[] = input.images.map((image, index) => ({
    image: { durationSeconds: 4, ...image },
    kenBurns: getKenBurnsEffect(index),
    index,
  }))

  // Total duration: sum of scene durations + 2s title card + 2s end card
  const sceneDuration = scenes.reduce((sum, s) => sum + (s.image.durationSeconds ?? 4), 0)
  const totalDurationSeconds = sceneDuration + 4
  const durationInFrames = Math.round(totalDurationSeconds * fps)

  const outputKey = `vision-board/${input.futureMemoryId}/${Date.now()}.mp4`
  const outputBucket = process.env.RENDER_OUTPUT_BUCKET ?? 'memory-cinema-renders'

  const remotionProps = {
    scenes,
    title: input.title,
    tagline: input.tagline,
    musicMood,
    fps,
    width,
    height,
  }

  const jobId = await queueRemotionRender({
    composition: 'VisionBoardTrailer',
    inputProps: remotionProps,
    outputBucket,
    outputKey,
    width,
    height,
    fps,
    durationInFrames,
  })

  return {
    jobId,
    totalDurationSeconds,
    scenes,
    outputUrl: null,
    status: 'queued',
    startedAt: new Date().toISOString(),
  }
}

/**
 * Polls the render queue for job status.
 * Returns the updated result including outputUrl when complete.
 */
export async function getVisionBoardRenderStatus(
  jobId: string,
): Promise<{ status: VisionBoardTrailerResult['status']; outputUrl: string | null }> {
  const renderQueueUrl = process.env.RENDER_QUEUE_URL
  if (!renderQueueUrl || jobId.startsWith('local-')) {
    // Dev stub
    return { status: 'complete', outputUrl: null }
  }

  const res = await fetch(`${renderQueueUrl}/status/${jobId}`)
  if (!res.ok) throw new Error(`Render queue status error: ${res.status}`)

  const data = (await res.json()) as {
    status: VisionBoardTrailerResult['status']
    outputUrl?: string
  }
  return { status: data.status, outputUrl: data.outputUrl ?? null }
}
