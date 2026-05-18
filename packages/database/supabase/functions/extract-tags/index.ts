import { createClient } from 'jsr:@supabase/supabase-js@2'

const SYSTEM_PROMPT = `Extract named entities from a personal memory.
Respond with JSON: { "people": [], "places": [], "dates": [], "objects": [], "themes": [] }`

Deno.serve(async (req: Request) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  )

  const { memoryId } = (await req.json()) as { memoryId?: string }
  if (!memoryId)
    return new Response(JSON.stringify({ error: 'memoryId required' }), { status: 400 })

  const { data: memory } = await supabase
    .from('memories')
    .select('id, title, content')
    .eq('id', memoryId)
    .single()
  if (!memory) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 })

  const input = [memory.title ? `Title: ${memory.title}` : '', memory.content]
    .filter(Boolean)
    .join('\n\n')

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: input.slice(0, 4000) },
      ],
    }),
  })

  const json = (await res.json()) as { choices: Array<{ message: { content: string } }> }
  const parsed = JSON.parse(json.choices[0]?.message?.content ?? '{}') as {
    people?: string[]
    places?: string[]
    dates?: string[]
    objects?: string[]
    themes?: string[]
  }

  const normalize = (arr: string[] = []) =>
    [...new Set(arr.map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 20)

  const people = normalize(parsed.people)
  const places = normalize(parsed.places)
  const dates = normalize(parsed.dates)
  const objects = normalize(parsed.objects)
  const themes = normalize(parsed.themes)
  const allTags = [...new Set([...people, ...places, ...dates, ...objects, ...themes])].slice(0, 50)

  await supabase.from('memories').update({ tags: allTags }).eq('id', memoryId)

  return new Response(
    JSON.stringify({
      memoryId,
      tags: { people, places, dates, objects, themes },
      count: allTags.length,
    }),
    {
      headers: { 'Content-Type': 'application/json' },
    },
  )
})
