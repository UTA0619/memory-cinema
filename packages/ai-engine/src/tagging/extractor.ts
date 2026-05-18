/* eslint-disable */
import OpenAI from 'openai'
import { z } from 'zod'

export const MemoryTagsSchema = z.object({
  people: z.array(z.string().max(100)),
  places: z.array(z.string().max(100)),
  dates: z.array(z.string().max(100)),
  objects: z.array(z.string().max(100)),
  themes: z.array(z.string().max(100)),
  /** All tags flattened — stored in memories.tags text[] */
  all: z.array(z.string().max(100)),
})

export type MemoryTags = z.infer<typeof MemoryTagsSchema>

const SYSTEM_PROMPT = `Extract named entities and key elements from a personal memory description.

Identify and categorize:
- people: named individuals or relationships (e.g., "Mom", "John", "best friend")
- places: named locations (e.g., "Paris", "childhood home", "Central Park")
- dates: time references (e.g., "Christmas 1995", "summer", "my 10th birthday")
- objects: significant items (e.g., "red bicycle", "old piano", "wedding ring")
- themes: abstract themes (e.g., "family reunion", "graduation", "first love")

Respond with valid JSON:
{
  "people": [],
  "places": [],
  "dates": [],
  "objects": [],
  "themes": []
}`

let _client: OpenAI | null = null
function getClient(): OpenAI {
  if (!_client) _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  return _client
}

/**
 * Extracts structured tags from a memory using GPT-4o.
 * Returns normalized, lowercased tags grouped by category.
 */
export async function extractMemoryTags(text: string, title?: string): Promise<MemoryTags> {
  const input = [title ? `Title: ${title}` : '', text].filter(Boolean).join('\n\n')

  const client = getClient()
  const completion = await client.chat.completions.create({
    model: 'gpt-4o',
    temperature: 0.1,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: input.slice(0, 4000) },
    ],
  })

  const content = completion.choices[0]?.message?.content
  if (!content) return emptyTags()

  const raw: unknown = JSON.parse(content)
  const parsed = z
    .object({
      people: z.array(z.string()).default([]),
      places: z.array(z.string()).default([]),
      dates: z.array(z.string()).default([]),
      objects: z.array(z.string()).default([]),
      themes: z.array(z.string()).default([]),
    })
    .safeParse(raw)

  if (!parsed.success) return emptyTags()

  const normalize = (tags: string[]) =>
    [...new Set(tags.map((t) => t.trim().toLowerCase()).filter((t) => t.length > 0))].slice(0, 20)

  const people = normalize(parsed.data.people)
  const places = normalize(parsed.data.places)
  const dates = normalize(parsed.data.dates)
  const objects = normalize(parsed.data.objects)
  const themes = normalize(parsed.data.themes)
  const all = [...new Set([...people, ...places, ...dates, ...objects, ...themes])].slice(0, 50)

  return MemoryTagsSchema.parse({ people, places, dates, objects, themes, all })
}

function emptyTags(): MemoryTags {
  return { people: [], places: [], dates: [], objects: [], themes: [], all: [] }
}
