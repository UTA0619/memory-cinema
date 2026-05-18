import { z } from 'zod'

export const SHOT_TYPES = [
  'establishing',
  'close_up',
  'medium',
  'wide',
  'aerial',
  'panning',
  'montage',
] as const

export const NARRATIVE_ARCS = [
  'triumph',
  'loss',
  'transformation',
  'celebration',
  'reflection',
] as const

export const SceneSchema = z.object({
  index: z.number().int().nonnegative(),
  title: z.string().max(200),
  description: z.string().max(1000),
  emotion: z.enum(['joy', 'sadness', 'nostalgia', 'love', 'grief', 'pride', 'wonder']),
  shotType: z.enum(SHOT_TYPES),
  durationSeconds: z.number().positive().max(30),
  /** Prompt for Replicate SDXL image generation */
  imagePrompt: z.string().max(500),
  /** Optional narration line for this scene */
  narrationLine: z.string().max(300).optional(),
})

export const SceneDecompositionSchema = z.object({
  memoryId: z.string().uuid(),
  scenes: z.array(SceneSchema).min(3).max(9),
  narrativeArc: z.enum(NARRATIVE_ARCS),
  totalDurationSeconds: z.number().positive(),
  synopsis: z.string().max(500),
})

export type Scene = z.infer<typeof SceneSchema>
export type SceneDecomposition = z.infer<typeof SceneDecompositionSchema>
