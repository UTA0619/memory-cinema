/* eslint-disable */
import OpenAI from 'openai'
import { z } from 'zod'

export const EnrichmentResultSchema = z.object({
  enrichedContent: z.string(),
  addedContext: z.array(z.string()),
  inferredDate: z.string().optional(),
  inferredLocation: z.string().optional(),
  inferredPeople: z.array(z.string()),
  confidence: z.number().min(0).max(1),
})

export type EnrichmentResult = z.infer<typeof EnrichmentResultSchema>

const TEXT_ENRICHMENT_PROMPT = `You are an AI assistant helping to enrich sparse personal memories with plausible context.

Given a brief or incomplete memory description, expand it with:
- Sensory details that would likely be present (what might have been seen, heard, felt)
- Temporal context (time of day, season, approximate era if inferable)
- Emotional atmosphere and mood
- Any implicit people, places, or objects that can be reasonably inferred

Do NOT invent specific facts (names, exact dates, specific addresses).
Stay true to the emotional core of the original memory.

Respond with JSON:
{
  "enrichedContent": "the expanded memory text",
  "addedContext": ["detail 1", "detail 2"],
  "inferredDate": "approximate date/time if inferable (e.g., 'summer evening', '1990s')",
  "inferredLocation": "location if inferable",
  "inferredPeople": ["relationship descriptions if applicable"],
  "confidence": 0-1
}`

const IMAGE_ANALYSIS_PROMPT = `You are analyzing a personal photo to extract memory context.
Describe what you see in detail: people present (relationships, approximate ages), setting and location,
time of day and season, mood and atmosphere, any objects or activities of significance.
Respond with a detailed paragraph description suitable for use as memory context.`

let _client: OpenAI | null = null
function getClient(): OpenAI {
  if (!_client) _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  return _client
}

/**
 * Enriches sparse memory text by inferring plausible context using GPT-4o.
 */
export async function enrichMemoryText(content: string, title?: string): Promise<EnrichmentResult> {
  if (content.split(/\s+/).length >= 50) {
    return {
      enrichedContent: content,
      addedContext: [],
      inferredPeople: [],
      confidence: 1.0,
    }
  }

  const client = getClient()
  const input = [title ? `Title: ${title}` : '', content].filter(Boolean).join('\n\n')

  const completion = await client.chat.completions.create({
    model: 'gpt-4o',
    temperature: 0.4,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: TEXT_ENRICHMENT_PROMPT },
      { role: 'user', content: input.slice(0, 4000) },
    ],
  })

  const responseContent = completion.choices[0]?.message?.content
  if (!responseContent) return fallback(content)

  const raw: unknown = JSON.parse(responseContent)
  const parsed = EnrichmentResultSchema.safeParse(raw)
  return parsed.success ? parsed.data : fallback(content)
}

/**
 * Analyzes a photo using GPT-4V to extract memory context (location, people, mood).
 * Returns a descriptive paragraph suitable for use as memory content.
 */
export async function analyzeImage(imageUrl: string): Promise<string> {
  const client = getClient()

  const completion = await client.chat.completions.create({
    model: 'gpt-4o',
    temperature: 0.3,
    max_tokens: 500,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: IMAGE_ANALYSIS_PROMPT },
          { type: 'image_url', image_url: { url: imageUrl, detail: 'high' } },
        ],
      },
    ],
  })

  return completion.choices[0]?.message?.content ?? ''
}

function fallback(content: string): EnrichmentResult {
  return {
    enrichedContent: content,
    addedContext: [],
    inferredPeople: [],
    confidence: 0.5,
  }
}
