import { z } from 'zod'

export const RenderJobStatusSchema = z.enum([
  'queued',
  'processing',
  'completed',
  'failed',
  'cancelled',
])

export type RenderJobStatus = z.infer<typeof RenderJobStatusSchema>

export const RenderFormatSchema = z.enum([
  'movie_trailer',
  'documentary',
  'emotional_timeline',
  'future_memory',
])

export type RenderFormat = z.infer<typeof RenderFormatSchema>

export const CinematicStyleSchema = z.enum([
  'vintage',
  'noir',
  'epic',
  'documentary',
  'dreamlike',
  'thriller',
  'romance',
  'comedy',
])

export const CreateRenderJobSchema = z.object({
  memoryId: z.string().uuid(),
  format: RenderFormatSchema,
  style: CinematicStyleSchema,
  aspectRatio: z.enum(['16:9', '9:16', '1:1']).default('16:9'),
  /** If true, generates a 10s preview before the full render */
  previewFirst: z.boolean().default(true),
})

export type CreateRenderJobRequest = z.infer<typeof CreateRenderJobSchema>

export const RenderJobProgressSchema = z.object({
  jobId: z.string().uuid(),
  status: RenderJobStatusSchema,
  /** 0-100 */
  progress: z.number().int().min(0).max(100),
  currentStep: z.string().optional(),
  errorMessage: z.string().optional(),
  /** URL to the output video when completed */
  outputUrl: z.string().url().optional(),
  /** URL to the 10s preview when available */
  previewUrl: z.string().url().optional(),
  updatedAt: z.string().datetime(),
})

export type RenderJobProgress = z.infer<typeof RenderJobProgressSchema>

/** Steps in the render pipeline with their weight for progress calculation */
export const RENDER_PIPELINE_STEPS = [
  { key: 'emotion_classify', label: 'Analyzing emotions', weight: 5 },
  { key: 'scene_decompose', label: 'Decomposing into scenes', weight: 10 },
  { key: 'image_generate', label: 'Generating scene images', weight: 40 },
  { key: 'narration_generate', label: 'Writing narration', weight: 10 },
  { key: 'audio_synthesize', label: 'Synthesizing voice', weight: 15 },
  { key: 'video_compose', label: 'Composing video', weight: 15 },
  { key: 'export', label: 'Exporting final video', weight: 5 },
] as const

export type PipelineStepKey = (typeof RENDER_PIPELINE_STEPS)[number]['key']
