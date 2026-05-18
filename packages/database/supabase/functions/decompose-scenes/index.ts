import { createClient } from 'jsr:@supabase/supabase-js@2'

const SHOT_TYPES = ['establishing', 'close_up', 'medium', 'wide', 'aerial', 'panning', 'montage']
const EMOTIONS = ['joy', 'sadness', 'nostalgia', 'love', 'grief', 'pride', 'wonder']
const NARRATIVE_ARCS = ['triumph', 'loss', 'transformation', 'celebration', 'reflection']

const SYSTEM_PROMPT = `You are a cinematic storyteller decomposing personal memories into 5-7 movie scenes.
Shot types: ${SHOT_TYPES.join(', ')}
Emotions: ${EMOTIONS.join(', ')}
Narrative arcs: ${NARRATIVE_ARCS.join(', ')}

Respond with JSON: { "scenes": [...], "narrativeArc": string, "synopsis": string }
Each scene: { "index": number, "title": string, "description": string, "emotion": string, "shotType": string, "durationSeconds": number, "imagePrompt": string, "narrationLine": string }`

Deno.serve(async (req: Request) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  )

  const { memoryId } = (await req.json()) as { memoryId?: string }
  if (!memoryId) {
    return new Response(JSON.stringify({ error: 'memoryId required' }), { status: 400 })
  }

  const { data: memory, error: fetchError } = await supabase
    .from('memories')
    .select('id, title, content')
    .eq('id', memoryId)
    .single()

  if (fetchError ?? !memory) {
    return new Response(JSON.stringify({ error: 'Memory not found' }), { status: 404 })
  }

  const input = [memory.title ? `Title: ${memory.title}` : '', memory.content]
    .filter(Boolean)
    .join('\n\n')

  const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      temperature: 0.7,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: input.slice(0, 6000) },
      ],
    }),
  })

  if (!openaiRes.ok) {
    return new Response(JSON.stringify({ error: 'OpenAI request failed' }), { status: 500 })
  }

  const openaiJson = (await openaiRes.json()) as {
    choices: Array<{ message: { content: string } }>
  }
  const content = openaiJson.choices[0]?.message?.content
  if (!content) {
    return new Response(JSON.stringify({ error: 'Empty OpenAI response' }), { status: 500 })
  }

  const parsed = JSON.parse(content) as {
    scenes: Array<{
      index: number
      title: string
      description: string
      emotion: string
      shotType: string
      durationSeconds: number
      imagePrompt: string
      narrationLine?: string
    }>
    narrativeArc: string
    synopsis: string
  }

  const sceneRows = parsed.scenes.map((scene, i) => ({
    memory_id: memoryId,
    scene_index: i,
    title: scene.title,
    description: scene.description,
    emotion: EMOTIONS.includes(scene.emotion) ? scene.emotion : 'nostalgia',
    shot_type: SHOT_TYPES.includes(scene.shotType) ? scene.shotType : 'medium',
    duration_seconds: Math.min(Math.max(scene.durationSeconds, 3), 30),
    image_prompt: scene.imagePrompt,
    narration_line: scene.narrationLine ?? null,
    status: 'pending',
  }))

  const { error: insertError } = await supabase.from('scenes').insert(sceneRows)
  if (insertError) {
    return new Response(JSON.stringify({ error: insertError.message }), { status: 500 })
  }

  const narrativeArc = NARRATIVE_ARCS.includes(parsed.narrativeArc)
    ? parsed.narrativeArc
    : 'reflection'

  await supabase
    .from('memories')
    .update({ status: 'scenes_ready' })
    .eq('id', memoryId)

  return new Response(
    JSON.stringify({
      memoryId,
      sceneCount: sceneRows.length,
      narrativeArc,
      synopsis: parsed.synopsis,
    }),
    { headers: { 'Content-Type': 'application/json' } },
  )
})
