import OpenAI from 'openai'
import { z } from 'zod'
import type { SceneDecompositionResult } from './types'
import type { EmotionType, CinematicStyle } from '@memory-cinema/types'

const SceneSchema = z.object({
  order: z.number().int().min(1),
  visualDescription: z.string(),
  emotionalBeat: z.enum([
    'joy',
    'melancholy',
    'nostalgia',
    'anticipation',
    'grief',
    'wonder',
    'love',
  ]),
  cameraAngle: z.string(),
  colorPalette: z.array(z.string()).length(3),
  musicMood: z.string(),
  durationSeconds: z.number().min(3).max(20),
})

const DecompositionSchema = z.object({
  scenes: z.array(SceneSchema).min(5).max(7),
})

export async function decomposeScenes(
  client: OpenAI,
  memoryText: string,
  dominantEmotion: EmotionType,
  style: CinematicStyle,
  sceneCount: 5 | 6 | 7 = 6,
): Promise<SceneDecompositionResult> {
  const completion = await client.chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You are a cinematic director and screenwriter specializing in the "${style}" visual style.
Transform the provided memory into exactly ${sceneCount} cinematic scenes.
Each scene must have:
- order: integer 1-${sceneCount}
- visualDescription: vivid description for AI image generation (2-3 sentences)
- emotionalBeat: the dominant emotion in this scene
- cameraAngle: e.g. "close-up", "wide establishing shot", "dutch angle", "bird's eye view"
- colorPalette: exactly 3 hex color codes that define this scene's mood
- musicMood: e.g. "gentle piano", "sweeping orchestral", "melancholic strings"
- durationSeconds: how long this scene plays (5-15 seconds, total must be ~60s)

Return JSON: { "scenes": [...] }`,
      },
      {
        role: 'user',
        content: `Memory: ${memoryText}\nDominant emotion: ${dominantEmotion}`,
      },
    ],
    temperature: 0.7,
    max_tokens: 2048,
  })

  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const raw: unknown = JSON.parse(completion.choices[0]?.message?.content ?? '{}')
  return DecompositionSchema.parse(raw)
}
