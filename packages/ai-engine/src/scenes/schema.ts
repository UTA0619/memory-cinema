import { z } from 'zod'

export const SceneSchema = z.object({
  index: z.number().int().nonnegative(),
  title: z.string().max(200),
  description: z.string().max(1000),
  /** Emotion associated with this specific scene */
  emotion: z.enum(['joy', 'sadness', 'nostalgia', 'love', 'grief', 'pride', 'wonder']),
  /** Suggested cinematic shot type */
  shotType: z.enum([
    'establishing',
    'close_up',
    'medium',
    'wide',
    'aerial',
    'panning',
    'montage',
  ]),
  /** Estimated duration for this scene in seconds */
  durationSeconds: z.number().positive().max(30),
  /** Prompt for Replicate image generation */
  imagePrompt: z.string().max(500),
})

export const SceneDecompositionSchema = z.object({
  memoryId: z.string().uuid(),
  scenes: z.array(SceneSchema).min(3).max(9),
  /** Overall narrative arc */
  narrativeArc: z.enum(['triumph', 'loss', 'transformation', 'celebration', 'reflection']),
  totalDurationSeconds: z.number().positive(),
})

export type Scene = z.infer<typeof SceneSchema>
export type SceneDecomposition = z.infer<typeof SceneDecompositionSchema>
