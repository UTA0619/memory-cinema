/* eslint-disable */
import OpenAI from 'openai'
import { z } from 'zod'

export type PrivacyLevel = 'private' | 'friends' | 'public'

export const PrivacyClassificationSchema = z.object({
  recommended: z.enum(['private', 'friends', 'public']),
  confidence: z.number().min(0).max(1),
  reasons: z.array(z.string()),
  sensitiveTopics: z.array(z.string()),
})

export type PrivacyClassification = z.infer<typeof PrivacyClassificationSchema>

const SYSTEM_PROMPT = `You are a privacy advisor helping classify the sensitivity of personal memories.

Analyze the memory and recommend a privacy level:
- "private": Contains sensitive personal information (medical, financial, relationship conflicts,
  grief, trauma, personal struggles, specific addresses, minors in private settings)
- "friends": Personal but not highly sensitive (family gatherings, friendships, mild personal
  stories, shared experiences with known people)
- "public": General positive memories suitable for public sharing (travel, celebrations,
  achievements, public events, general life moments with no sensitive content)

Respond with JSON:
{
  "recommended": "private" | "friends" | "public",
  "confidence": 0-1,
  "reasons": ["reason 1", "reason 2"],
  "sensitiveTopics": ["topic if any"]
}`

let _client: OpenAI | null = null
function getClient(): OpenAI {
  if (!_client) _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  return _client
}

/**
 * Classifies the recommended privacy level for a memory using GPT-4o.
 * The user's explicit privacy setting always takes precedence — this is advisory only.
 */
export async function classifyPrivacy(
  text: string,
  title?: string,
): Promise<PrivacyClassification> {
  if (!text.trim()) {
    return { recommended: 'private', confidence: 1.0, reasons: ['No content'], sensitiveTopics: [] }
  }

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
  if (!content) return { recommended: 'private', confidence: 1.0, reasons: [], sensitiveTopics: [] }

  const raw: unknown = JSON.parse(content)
  const parsed = PrivacyClassificationSchema.safeParse(raw)
  return parsed.success
    ? parsed.data
    : { recommended: 'private', confidence: 1.0, reasons: [], sensitiveTopics: [] }
}

/**
 * Content moderation guard — returns true if content should be blocked.
 * Called before persisting to catch CSAM, violence, or illegal content.
 */
export async function moderateContent(
  text: string,
): Promise<{ flagged: boolean; categories: string[] }> {
  const client = getClient()
  const response = await client.moderations.create({ input: text.slice(0, 4000) })
  const result = response.results[0]
  if (!result) return { flagged: false, categories: [] }

  const flaggedCategories = Object.entries(result.categories)
    .filter(([, flagged]) => flagged)
    .map(([category]) => category)

  return { flagged: result.flagged, categories: flaggedCategories }
}
