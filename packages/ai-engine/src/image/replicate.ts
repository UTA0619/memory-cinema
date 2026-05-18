/* eslint-disable */
import { z } from 'zod'

const SDXL_MODEL =
  'stability-ai/sdxl:39ed52f2319f9b2db9d3c7f23d994e3e73a1c4a42d32f5c3a9a6efeb9c16e0d4'

export type CinematicStyle =
  | 'vintage'
  | 'noir'
  | 'epic'
  | 'documentary'
  | 'dreamlike'
  | 'thriller'
  | 'romance'
  | 'comedy'

/** Style-specific negative prompts and trigger words for SDXL */
const STYLE_CONFIG: Record<CinematicStyle, { prefix: string; negativePrompt: string }> = {
  vintage: {
    prefix: 'vintage film photography, kodachrome colors, film grain, faded edges,',
    negativePrompt: 'digital, modern, sharp, clean, CGI',
  },
  noir: {
    prefix: 'film noir, black and white, dramatic shadows, high contrast, 1940s style,',
    negativePrompt: 'color, bright, cheerful, modern',
  },
  epic: {
    prefix: 'epic cinematic photography, golden hour, dramatic lighting, widescreen,',
    negativePrompt: 'mundane, flat lighting, amateurish',
  },
  documentary: {
    prefix: 'documentary photography, natural lighting, candid moment, photojournalism style,',
    negativePrompt: 'posed, studio lighting, artificial',
  },
  dreamlike: {
    prefix: 'dreamlike atmosphere, soft pastel colors, ethereal light, magical realism,',
    negativePrompt: 'harsh, realistic, dark, gritty',
  },
  thriller: {
    prefix: 'tense cinematic thriller, dark atmosphere, moody shadows, desaturated colors,',
    negativePrompt: 'bright, cheerful, warm, comfortable',
  },
  romance: {
    prefix: 'romantic photography, warm golden light, bokeh, soft focus, intimate moment,',
    negativePrompt: 'cold, harsh, dramatic, scary',
  },
  comedy: {
    prefix: 'bright cheerful photography, warm colors, sunny lighting, joyful atmosphere,',
    negativePrompt: 'dark, moody, dramatic, intense',
  },
}

const ReplicateOutputSchema = z.object({
  /** Public URL of the generated image */
  url: z.string().url(),
})

export interface GenerateSceneImageOptions {
  prompt: string
  style: CinematicStyle
  /** Aspect ratio — default 16:9 for cinematic */
  aspectRatio?: '16:9' | '9:16' | '1:1'
  /** Seed for reproducibility */
  seed?: number
}

export interface SceneImageResult {
  url: string
  prompt: string
  style: CinematicStyle
  seed: number
}

/**
 * Generates a cinematic image for a scene using Replicate SDXL.
 * Returns a public URL — caller should upload to R2 for permanent storage.
 */
export async function generateSceneImage(
  options: GenerateSceneImageOptions,
): Promise<SceneImageResult> {
  const {
    prompt,
    style,
    aspectRatio = '16:9',
    seed = Math.floor(Math.random() * 2 ** 32),
  } = options

  const styleConfig = STYLE_CONFIG[style]
  const fullPrompt = `${styleConfig.prefix} ${prompt}, masterpiece, high quality, cinematic`

  const [width, height] = aspectRatioToDimensions(aspectRatio)

  const prediction = await createPrediction({
    model: SDXL_MODEL,
    input: {
      prompt: fullPrompt,
      negative_prompt: `${styleConfig.negativePrompt}, blurry, low quality, watermark, text, logo`,
      width,
      height,
      num_inference_steps: 30,
      guidance_scale: 7.5,
      seed,
    },
  })

  const output = await pollPrediction(prediction.id)

  // SDXL returns an array of URLs
  const urls = z.array(z.string().url()).parse(output)
  const url = urls[0]
  if (!url) throw new Error('No image URL in Replicate response')

  return { url, prompt: fullPrompt, style, seed }
}

/**
 * Generates images for all scenes in a memory in parallel (max 5 concurrent).
 */
export async function generateScenesImages(
  scenes: Array<{ sceneId: string; imagePrompt: string }>,
  style: CinematicStyle,
  aspectRatio: '16:9' | '9:16' | '1:1' = '16:9',
): Promise<Array<{ sceneId: string; result: SceneImageResult }>> {
  const CONCURRENCY = 5
  const results: Array<{ sceneId: string; result: SceneImageResult }> = []

  for (let i = 0; i < scenes.length; i += CONCURRENCY) {
    const batch = scenes.slice(i, i + CONCURRENCY)
    const batchResults = await Promise.all(
      batch.map(async ({ sceneId, imagePrompt }) => ({
        sceneId,
        result: await generateSceneImage({ prompt: imagePrompt, style, aspectRatio }),
      })),
    )
    results.push(...batchResults)
  }

  return results
}

// ------------------------------------------------------------------
// Replicate API helpers
// ------------------------------------------------------------------

interface Prediction {
  id: string
  status: 'starting' | 'processing' | 'succeeded' | 'failed' | 'canceled'
  output?: unknown
  error?: string
}

async function createPrediction(body: {
  model: string
  input: Record<string, unknown>
}): Promise<Prediction> {
  const response = await fetch('https://api.replicate.com/v1/predictions', {
    method: 'POST',
    headers: {
      Authorization: `Token ${process.env.REPLICATE_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ version: body.model.split(':')[1], input: body.input }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Replicate prediction creation failed: ${response.status} ${text}`)
  }

  return response.json() as Promise<Prediction>
}

async function pollPrediction(id: string, maxAttempts = 60): Promise<unknown> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    await sleep(2000)

    const response = await fetch(`https://api.replicate.com/v1/predictions/${id}`, {
      headers: { Authorization: `Token ${process.env.REPLICATE_API_TOKEN}` },
    })

    if (!response.ok) throw new Error(`Replicate poll failed: ${response.status}`)

    const prediction = (await response.json()) as Prediction

    if (prediction.status === 'succeeded') return prediction.output
    if (prediction.status === 'failed')
      throw new Error(`Replicate prediction failed: ${prediction.error ?? 'unknown'}`)
    if (prediction.status === 'canceled') throw new Error('Replicate prediction canceled')
  }

  throw new Error(`Replicate prediction timed out after ${maxAttempts * 2}s`)
}

function aspectRatioToDimensions(ratio: '16:9' | '9:16' | '1:1'): [number, number] {
  const map: Record<string, [number, number]> = {
    '16:9': [1344, 768],
    '9:16': [768, 1344],
    '1:1': [1024, 1024],
  }
  return map[ratio] ?? [1344, 768]
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
