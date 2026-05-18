import OpenAI from 'openai'
import { z } from 'zod'

export type Emotion = 'joy' | 'sadness' | 'nostalgia' | 'love' | 'grief' | 'pride' | 'wonder'

const EMOTIONS: Emotion[] = ['joy', 'sadness', 'nostalgia', 'love', 'grief', 'pride', 'wonder']

const EmotionResponseSchema = z.object({
  emotions: z.array(z.enum(['joy', 'sadness', 'nostalgia', 'love', 'grief', 'pride', 'wonder'])),
  primaryEmotion: z.enum(['joy', 'sadness', 'nostalgia', 'love', 'grief', 'pride', 'wonder']),
  confidence: z.number().min(0).max(1),
  rationale: z.string(),
})

type EmotionResponse = z.infer<typeof EmotionResponseSchema>

let _client: OpenAI | null = null

function getClient(): OpenAI {
  if (!_client) {
    _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  }
  return _client
}

const SYSTEM_PROMPT = `You are an expert at identifying human emotions in personal memories and life experiences.
Given a piece of text describing a memory, identify the core emotions present.

Choose from exactly these emotions: ${EMOTIONS.join(', ')}

Respond with valid JSON matching this schema:
{
  "emotions": string[],     // all relevant emotions, most prominent first
  "primaryEmotion": string, // single most dominant emotion
  "confidence": number,     // 0-1 confidence score
  "rationale": string       // 1-2 sentence explanation
}`

/**
 * Classifies the emotional content of a memory text using GPT-4o.
 * Returns emotions ranked by prominence, primary emotion first.
 */
export async function classifyEmotion(text: string): Promise<Emotion[]> {
  if (!text.trim()) return ['nostalgia']

  const client = getClient()

  const completion = await client.chat.completions.create({
    model: 'gpt-4o',
    temperature: 0.2,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: text.slice(0, 4000) },
    ],
  })

  const content = completion.choices[0]?.message?.content
  if (!content) return ['nostalgia']

  const raw: unknown = JSON.parse(content)
  const parsed = EmotionResponseSchema.safeParse(raw)
  if (!parsed.success) return ['nostalgia']

  return parsed.data.emotions
}

/**
 * Full emotion analysis with confidence and rationale — used by the admin dashboard.
 */
export async function analyzeEmotion(text: string): Promise<EmotionResponse> {
  if (!text.trim()) {
    return {
      emotions: ['nostalgia'],
      primaryEmotion: 'nostalgia',
      confidence: 0.5,
      rationale: 'No text content provided.',
    }
  }

  const client = getClient()

  const completion = await client.chat.completions.create({
    model: 'gpt-4o',
    temperature: 0.2,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: text.slice(0, 4000) },
    ],
  })

  const content = completion.choices[0]?.message?.content
  if (!content) {
    return {
      emotions: ['nostalgia'],
      primaryEmotion: 'nostalgia',
      confidence: 0.5,
      rationale: 'Unable to analyze emotion.',
    }
  }

  const raw: unknown = JSON.parse(content)
  const parsed = EmotionResponseSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      emotions: ['nostalgia'],
      primaryEmotion: 'nostalgia',
      confidence: 0.5,
      rationale: 'Invalid response from emotion classifier.',
    }
  }

  return parsed.data
}
