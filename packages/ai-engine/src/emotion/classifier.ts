/* eslint-disable */
import OpenAI from 'openai'
import { z } from 'zod'
import { EMOTION_LABELS, EmotionAnalysisSchema, EmotionScoresSchema } from './types'
import type { Emotion, EmotionAnalysis, EmotionScores } from './types'

const GPT4O_RESPONSE_SCHEMA = z.object({
  emotions: z.array(z.enum(EMOTION_LABELS)),
  primaryEmotion: z.enum(EMOTION_LABELS),
  confidence: z.number().min(0).max(1),
  rationale: z.string(),
  scores: z.record(z.string(), z.number().min(0).max(1)).optional(),
})

let _client: OpenAI | null = null

function getClient(): OpenAI {
  if (!_client) {
    _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  }
  return _client
}

const SYSTEM_PROMPT = `You are an expert at identifying human emotions in personal memories and life experiences.

Given a piece of text describing a memory, identify the core emotions present.
Valid emotions: ${EMOTION_LABELS.join(', ')}

Rules:
- List all relevant emotions, most prominent first
- Assign a 0-1 score to each emotion in the memory
- Be sensitive to mixed or complex emotional states
- Nostalgia often co-occurs with joy and sadness

Respond with valid JSON:
{
  "emotions": string[],
  "primaryEmotion": string,
  "confidence": number,
  "rationale": string,
  "scores": { "joy": 0.8, "nostalgia": 0.6, ... }
}`

const FALLBACK: EmotionAnalysis = {
  emotions: ['nostalgia'],
  primaryEmotion: 'nostalgia',
  confidence: 0.5,
  rationale: 'Unable to classify emotion.',
}

async function callGPT4o(text: string): Promise<EmotionAnalysis> {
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
  if (!content) return FALLBACK

  const raw: unknown = JSON.parse(content)
  const parsed = GPT4O_RESPONSE_SCHEMA.safeParse(raw)
  if (!parsed.success) return FALLBACK

  return EmotionAnalysisSchema.parse({
    emotions: parsed.data.emotions,
    primaryEmotion: parsed.data.primaryEmotion,
    confidence: parsed.data.confidence,
    rationale: parsed.data.rationale,
  })
}

/**
 * Returns ranked emotion array for the given memory text.
 * Lightweight — use in the ingestion pipeline.
 */
export async function classifyEmotion(text: string): Promise<Emotion[]> {
  if (!text.trim()) return ['nostalgia']
  const result = await callGPT4o(text)
  return result.emotions
}

/**
 * Full emotion analysis including confidence and rationale.
 * Use for timeline enrichment and admin dashboard.
 */
export async function analyzeEmotion(text: string): Promise<EmotionAnalysis> {
  if (!text.trim()) return FALLBACK
  return callGPT4o(text)
}

/**
 * Returns a per-emotion score map (0-1) for timeline visualization.
 * Falls back to setting primaryEmotion=1.0 if GPT-4o doesn't return scores.
 */
export async function scoreEmotions(text: string): Promise<EmotionScores> {
  if (!text.trim()) {
    return EmotionScoresSchema.parse({ nostalgia: 1.0 })
  }

  const client = getClient()

  const completion = await client.chat.completions.create({
    model: 'gpt-4o',
    temperature: 0.1,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: text.slice(0, 4000) },
    ],
  })

  const content = completion.choices[0]?.message?.content
  if (!content) return EmotionScoresSchema.parse({ nostalgia: 1.0 })

  const raw: unknown = JSON.parse(content)
  const parsed = GPT4O_RESPONSE_SCHEMA.safeParse(raw)
  if (!parsed.success || !parsed.data.scores) {
    return EmotionScoresSchema.parse({ [parsed.data?.primaryEmotion ?? 'nostalgia']: 1.0 })
  }

  // Only keep known emotion keys
  const filtered: Record<string, number> = {}
  for (const key of EMOTION_LABELS) {
    const score = parsed.data.scores[key]
    if (typeof score === 'number') filtered[key] = score
  }

  return EmotionScoresSchema.parse(filtered)
}
