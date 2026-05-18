import { createClient } from 'jsr:@supabase/supabase-js@2'

const EMOTION_LABELS = ['joy', 'sadness', 'nostalgia', 'love', 'grief', 'pride', 'wonder'] as const
type Emotion = (typeof EMOTION_LABELS)[number]

const SYSTEM_PROMPT = `You are an expert at identifying human emotions in personal memories.
Valid emotions: ${EMOTION_LABELS.join(', ')}
Respond with JSON: { "emotions": string[], "primaryEmotion": string, "confidence": number, "scores": { emotion: 0-1 } }`

async function classifyWithGPT4o(text: string): Promise<{
  primaryEmotion: Emotion
  emotions: Emotion[]
  scores: Partial<Record<Emotion, number>>
}> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: text.slice(0, 4000) },
      ],
    }),
  })

  if (!response.ok) throw new Error(`OpenAI error: ${response.status}`)

  const json = (await response.json()) as { choices: Array<{ message: { content: string } }> }
  const content = json.choices[0]?.message?.content
  if (!content) throw new Error('Empty OpenAI response')

  const parsed = JSON.parse(content) as {
    primaryEmotion?: string
    emotions?: string[]
    scores?: Record<string, number>
  }

  const primaryEmotion = (
    EMOTION_LABELS.includes(parsed.primaryEmotion as Emotion) ? parsed.primaryEmotion : 'nostalgia'
  ) as Emotion

  const emotions = (parsed.emotions ?? [primaryEmotion]).filter((e): e is Emotion =>
    EMOTION_LABELS.includes(e as Emotion),
  ) as Emotion[]

  const scores: Partial<Record<Emotion, number>> = {}
  if (parsed.scores) {
    for (const key of EMOTION_LABELS) {
      const score = parsed.scores[key]
      if (typeof score === 'number') scores[key] = score
    }
  }

  return { primaryEmotion, emotions, scores }
}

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
    .select('id, content, title')
    .eq('id', memoryId)
    .single()

  if (fetchError ?? !memory) {
    return new Response(JSON.stringify({ error: 'Memory not found' }), { status: 404 })
  }

  const text = [memory.title, memory.content].filter(Boolean).join('\n\n')

  try {
    const { primaryEmotion, emotions, scores } = await classifyWithGPT4o(text)

    await supabase
      .from('memories')
      .update({
        primary_emotion: primaryEmotion,
        emotion_scores: scores,
        status: 'classified',
      })
      .eq('id', memoryId)

    return new Response(JSON.stringify({ memoryId, primaryEmotion, emotions, scores }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Classification failed'
    return new Response(JSON.stringify({ error: message }), { status: 500 })
  }
})
