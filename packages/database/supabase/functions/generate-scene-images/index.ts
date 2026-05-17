import { createClient } from 'jsr:@supabase/supabase-js@2'

type CinematicStyle =
  | 'vintage'
  | 'noir'
  | 'epic'
  | 'documentary'
  | 'dreamlike'
  | 'thriller'
  | 'romance'
  | 'comedy'

const STYLE_CONFIG: Record<CinematicStyle, { prefix: string; negative: string }> = {
  vintage: {
    prefix: 'vintage film photography, kodachrome colors, film grain,',
    negative: 'digital, modern, sharp, CGI',
  },
  noir: {
    prefix: 'film noir, black and white, dramatic shadows, high contrast,',
    negative: 'color, bright, cheerful, modern',
  },
  epic: {
    prefix: 'epic cinematic, golden hour, dramatic lighting, widescreen,',
    negative: 'mundane, flat, amateurish',
  },
  documentary: {
    prefix: 'documentary photography, natural lighting, candid, photojournalism,',
    negative: 'posed, studio, artificial',
  },
  dreamlike: {
    prefix: 'dreamlike, soft pastels, ethereal, magical realism,',
    negative: 'harsh, realistic, dark, gritty',
  },
  thriller: {
    prefix: 'thriller, dark atmosphere, moody shadows, desaturated,',
    negative: 'bright, cheerful, warm',
  },
  romance: {
    prefix: 'romantic photography, warm light, bokeh, soft focus, intimate,',
    negative: 'cold, harsh, dramatic, scary',
  },
  comedy: {
    prefix: 'bright cheerful photography, warm colors, sunny, joyful,',
    negative: 'dark, moody, dramatic, intense',
  },
}

async function generateImage(
  prompt: string,
  style: CinematicStyle,
  aspectRatio: '16:9' | '9:16' | '1:1',
): Promise<string> {
  const config = STYLE_CONFIG[style]
  const fullPrompt = `${config.prefix} ${prompt}, masterpiece, high quality, cinematic`
  const dimensions: Record<string, [number, number]> = {
    '16:9': [1344, 768],
    '9:16': [768, 1344],
    '1:1': [1024, 1024],
  }
  const [width, height] = dimensions[aspectRatio] ?? [1344, 768]

  const predRes = await fetch('https://api.replicate.com/v1/predictions', {
    method: 'POST',
    headers: {
      Authorization: `Token ${Deno.env.get('REPLICATE_API_TOKEN')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      version: '39ed52f2319f9b2db9d3c7f23d994e3e73a1c4a42d32f5c3a9a6efeb9c16e0d4',
      input: {
        prompt: fullPrompt,
        negative_prompt: `${config.negative}, blurry, low quality, watermark, text`,
        width,
        height,
        num_inference_steps: 30,
        guidance_scale: 7.5,
      },
    }),
  })

  if (!predRes.ok) throw new Error(`Replicate error: ${predRes.status}`)

  const pred = (await predRes.json()) as { id: string }

  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 2000))
    const pollRes = await fetch(`https://api.replicate.com/v1/predictions/${pred.id}`, {
      headers: { Authorization: `Token ${Deno.env.get('REPLICATE_API_TOKEN')}` },
    })
    const polled = (await pollRes.json()) as {
      status: string
      output?: string[]
      error?: string
    }
    if (polled.status === 'succeeded' && polled.output?.[0]) return polled.output[0]
    if (polled.status === 'failed') throw new Error(polled.error ?? 'Replicate failed')
  }

  throw new Error('Replicate prediction timed out')
}

Deno.serve(async (req: Request) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  )

  const body = (await req.json()) as {
    memoryId?: string
    style?: CinematicStyle
    aspectRatio?: '16:9' | '9:16' | '1:1'
  }

  const { memoryId, style = 'epic', aspectRatio = '16:9' } = body
  if (!memoryId) {
    return new Response(JSON.stringify({ error: 'memoryId required' }), { status: 400 })
  }

  const { data: scenes, error } = await supabase
    .from('scenes')
    .select('id, image_prompt')
    .eq('memory_id', memoryId)
    .eq('status', 'pending')
    .order('scene_index')

  if (error ?? !scenes?.length) {
    return new Response(JSON.stringify({ error: 'No pending scenes found' }), { status: 404 })
  }

  const results: Array<{ sceneId: string; imageUrl: string }> = []
  const errors: Array<{ sceneId: string; error: string }> = []

  for (const scene of scenes) {
    try {
      const imageUrl = await generateImage(scene.image_prompt as string, style, aspectRatio)

      await supabase
        .from('scenes')
        .update({ image_url: imageUrl, status: 'image_ready' })
        .eq('id', scene.id)

      results.push({ sceneId: scene.id as string, imageUrl })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      errors.push({ sceneId: scene.id as string, error: message })
    }
  }

  const allReady = (await supabase
    .from('scenes')
    .select('id')
    .eq('memory_id', memoryId)
    .eq('status', 'pending')).data?.length === 0

  if (allReady) {
    await supabase
      .from('memories')
      .update({ status: 'images_ready' })
      .eq('id', memoryId)
  }

  return new Response(JSON.stringify({ generated: results.length, errors }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
