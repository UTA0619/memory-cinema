/* eslint-disable */
import OpenAI from 'openai'
import { z } from 'zod'
import { SceneDecompositionSchema, SceneSchema } from './schema'
import type { SceneDecomposition } from './schema'

const GPT4O_RESPONSE_SCHEMA = z.object({
  scenes: z.array(
    z.object({
      index: z.number(),
      title: z.string(),
      description: z.string(),
      emotion: z.string(),
      shotType: z.string(),
      durationSeconds: z.number(),
      imagePrompt: z.string(),
      narrationLine: z.string().optional(),
    }),
  ),
  narrativeArc: z.string(),
  synopsis: z.string(),
})

let _client: OpenAI | null = null

function getClient(): OpenAI {
  if (!_client) {
    _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  }
  return _client
}

const SYSTEM_PROMPT = `You are a cinematic storyteller and film director decomposing personal memories into movie scenes.

Given a memory description, create 5-7 distinct scenes that would form a cohesive cinematic piece.
Each scene should have clear emotional resonance and visual identity.

Shot types: establishing, close_up, medium, wide, aerial, panning, montage
Emotions: joy, sadness, nostalgia, love, grief, pride, wonder
Narrative arcs: triumph, loss, transformation, celebration, reflection

For imagePrompt: write a detailed cinematic description for SDXL image generation.
Include: lighting, color palette, composition, camera angle, mood.
Example: "Golden hour light streaming through bedroom window, soft bokeh, warm amber tones, dust motes visible, nostalgic mood, medium shot, film grain"

Respond with valid JSON:
{
  "scenes": [
    {
      "index": 0,
      "title": "Scene title",
      "description": "What happens in this scene",
      "emotion": "joy",
      "shotType": "establishing",
      "durationSeconds": 8,
      "imagePrompt": "Detailed visual description for image generation...",
      "narrationLine": "Optional voice-over line for this scene"
    }
  ],
  "narrativeArc": "celebration",
  "synopsis": "2-3 sentence synopsis of the full piece"
}`

/**
 * Decomposes a memory into 5-7 cinematic scenes using GPT-4o.
 * Each scene includes a visual prompt for Replicate SDXL generation.
 */
export async function decomposeMemoryIntoScenes(
  memoryId: string,
  content: string,
  title?: string,
): Promise<SceneDecomposition> {
  const client = getClient()

  const input = [title ? `Title: ${title}` : '', content].filter(Boolean).join('\n\n')

  const completion = await client.chat.completions.create({
    model: 'gpt-4o',
    temperature: 0.7,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: input.slice(0, 6000) },
    ],
  })

  const responseContent = completion.choices[0]?.message?.content
  if (!responseContent) {
    throw new Error('Empty response from GPT-4o scene decomposer')
  }

  const raw: unknown = JSON.parse(responseContent)
  const parsed = GPT4O_RESPONSE_SCHEMA.safeParse(raw)
  if (!parsed.success) {
    throw new Error(`Invalid scene decomposition response: ${parsed.error.message}`)
  }

  // Validate and coerce individual scenes, filtering out invalid ones
  const scenes = parsed.data.scenes
    .map((s, i) => {
      const result = SceneSchema.safeParse({ ...s, index: i })
      return result.success ? result.data : null
    })
    .filter((s): s is NonNullable<typeof s> => s !== null)

  if (scenes.length < 3) {
    throw new Error(`Too few valid scenes generated: ${scenes.length}`)
  }

  const totalDurationSeconds = scenes.reduce((sum, s) => sum + s.durationSeconds, 0)

  return SceneDecompositionSchema.parse({
    memoryId,
    scenes,
    narrativeArc: parsed.data.narrativeArc,
    totalDurationSeconds,
    synopsis: parsed.data.synopsis,
  })
}

/**
 * Persists scene decomposition to the database.
 */
export async function persistScenes(
  decomposition: SceneDecomposition,
  supabase: { from: (table: string) => unknown },
): Promise<void> {
  const db = supabase as Parameters<typeof supabase.from>[0] extends string
    ? typeof supabase
    : never

  // Insert scenes as individual rows
  const sceneRows = decomposition.scenes.map((scene) => ({
    memory_id: decomposition.memoryId,
    scene_index: scene.index,
    title: scene.title,
    description: scene.description,
    emotion: scene.emotion,
    shot_type: scene.shotType,
    duration_seconds: scene.durationSeconds,
    image_prompt: scene.imagePrompt,
    narration_line: scene.narrationLine ?? null,
    status: 'pending',
  }))

  // @ts-expect-error — dynamic Supabase client typing
  const { error } = await db.from('scenes').insert(sceneRows)
  if (error) throw new Error(`Failed to persist scenes: ${(error as { message: string }).message}`)

  // Update memory with narrative arc and synopsis
  // @ts-expect-error — dynamic Supabase client typing
  await db
    .from('memories')
    .update({
      narrative_arc: decomposition.narrativeArc,
      synopsis: decomposition.synopsis,
      status: 'scenes_ready',
    })
    .eq('id', decomposition.memoryId)
}
