import OpenAI from 'openai'
import { z } from 'zod'
import type { EmotionClassificationResult } from './types'
import type { EmotionType } from '@memory-cinema/types'

const EMOTIONS: EmotionType[] = [
  'joy',
  'melancholy',
  'nostalgia',
  'anticipation',
  'grief',
  'wonder',
  'love',
]

const EmotionResultSchema = z.object({
  dominant: z.enum(['joy', 'melancholy', 'nostalgia', 'anticipation', 'grief', 'wonder', 'love']),
  scores: z.object({
    joy: z.number().min(0).max(1),
    melancholy: z.number().min(0).max(1),
    nostalgia: z.number().min(0).max(1),
    anticipation: z.number().min(0).max(1),
    grief: z.number().min(0).max(1),
    wonder: z.number().min(0).max(1),
    love: z.number().min(0).max(1),
  }),
  confidence: z.number().min(0).max(1),
})

export async function classifyEmotion(
  client: OpenAI,
  memoryText: string,
  metadata?: { date?: string; location?: string; tags?: string[] },
): Promise<EmotionClassificationResult> {
  const contextParts = [memoryText]
  if (metadata?.date) contextParts.push(`Date: ${metadata.date}`)
  if (metadata?.location) contextParts.push(`Location: ${metadata.location}`)
  if (metadata?.tags?.length) contextParts.push(`Tags: ${metadata.tags.join(', ')}`)

  const completion = await client.chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You are an expert emotional analyst specializing in human memory and nostalgia.
Analyze the provided memory and classify its emotional content.
Return JSON with this exact shape:
{
  "dominant": "<one of: ${EMOTIONS.join(' | ')}>",
  "scores": { "joy": 0-1, "melancholy": 0-1, "nostalgia": 0-1, "anticipation": 0-1, "grief": 0-1, "wonder": 0-1, "love": 0-1 },
  "confidence": 0-1
}
All score values must be between 0 and 1. Scores should reflect the relative emotional weight.`,
      },
      {
        role: 'user',
        content: contextParts.join('\n'),
      },
    ],
    temperature: 0.3,
    max_tokens: 256,
  })

  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const raw: unknown = JSON.parse(completion.choices[0]?.message?.content ?? '{}')
  return EmotionResultSchema.parse(raw)
}
