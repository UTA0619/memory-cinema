/* eslint-disable */
/**
 * Goal tracking — emotional timeline milestone integration.
 *
 * When a future_memory_goal is marked complete, this module:
 * 1. Computes an EmotionDataPoint to insert into the emotional timeline
 * 2. Optionally asks GPT-4o to generate a short milestone reflection
 *    (used as the milestone note on the timeline entry)
 */

import type { EmotionType } from '@memory-cinema/types'

export interface GoalCompletionInput {
  /** The future memory this goal belongs to */
  futureMemory: {
    id: string
    title: string
    category: string
    intendedEmotion: string
  }
  /** The goal that was just completed */
  goal: {
    id: string
    title: string
    description?: string
    /** Date the goal was created */
    createdAt: string
  }
  /** Date the goal was completed (ISO date string, default: today) */
  completedAt?: string
  /** Optional user name for personalisation */
  userName?: string
  /** Whether to generate a GPT-4o milestone reflection (default: true) */
  generateReflection?: boolean
}

export interface EmotionalTimelineMilestone {
  /** Links to the emotional timeline's emotion_data_points */
  date: string
  emotion: EmotionType
  score: number
  /** The future memory that contained this goal */
  futureMemoryId: string
  /** The goal that was completed */
  goalId: string
  /** Source tag so the timeline can display a special "goal completed" badge */
  source: 'goal_completion'
  /** GPT-4o generated reflection (if requested) */
  reflectionNote?: string
}

export interface GoalMilestoneResult {
  milestone: EmotionalTimelineMilestone
  /** True if the reflection was generated via GPT-4o */
  reflectionGenerated: boolean
}

// ------------------------------------------------------------------
// Emotion mapping
// ------------------------------------------------------------------

// Map common intended emotions to EmotionType; fall back to 'joy'
const EMOTION_MAP: Record<string, EmotionType> = {
  joy: 'joy',
  happy: 'joy',
  happiness: 'joy',
  love: 'love',
  wonder: 'wonder',
  awe: 'wonder',
  anticipation: 'anticipation',
  hope: 'anticipation',
  excited: 'anticipation',
  excitement: 'anticipation',
  nostalgia: 'nostalgia',
  melancholy: 'melancholy',
  grief: 'grief',
}

function mapToEmotionType(intendedEmotion: string): EmotionType {
  const key = intendedEmotion.toLowerCase().trim()
  return EMOTION_MAP[key] ?? 'joy'
}

// ------------------------------------------------------------------
// GPT-4o reflection
// ------------------------------------------------------------------

const REFLECTION_SYSTEM_PROMPT = `You are a warm life coach. Write a single short sentence (max 25 words)
celebrating the user completing a goal that is part of their future vision.
Be specific to the goal — avoid generic phrases. Do not use quotation marks.
Return only the sentence, nothing else.`

async function generateMilestoneReflection(input: GoalCompletionInput): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) throw new Error('OPENAI_API_KEY is not set')

  const name = input.userName ? `User: ${input.userName}\n` : ''
  const userPrompt = `${name}Future vision: "${input.futureMemory.title}"
Goal just completed: "${input.goal.title}"${input.goal.description ? `\nGoal details: ${input.goal.description}` : ''}
Category: ${input.futureMemory.category}
Intended emotion: ${input.futureMemory.intendedEmotion}

Write a celebratory milestone sentence for this achievement.`

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: REFLECTION_SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.8,
      max_tokens: 60,
    }),
  })

  if (response.status === 429) {
    throw Object.assign(new Error('OpenAI rate limited'), { retryable: true })
  }
  if (!response.ok) throw new Error(`OpenAI API error: ${response.status}`)

  const json = (await response.json()) as {
    choices: Array<{ message: { content: string } }>
  }

  return (json.choices[0]?.message?.content ?? '').trim()
}

// ------------------------------------------------------------------
// Public API
// ------------------------------------------------------------------

export async function buildGoalMilestone(input: GoalCompletionInput): Promise<GoalMilestoneResult> {
  const completedAt = input.completedAt ?? new Date().toISOString().slice(0, 10)
  const emotion = mapToEmotionType(input.futureMemory.intendedEmotion)

  // Score: 0.85 base (achievement is a strong positive signal), capped at 0.95
  const score = Math.min(0.95, 0.85)

  let reflectionNote: string | undefined
  let reflectionGenerated = false

  if (input.generateReflection !== false) {
    try {
      reflectionNote = await generateMilestoneReflection(input)
      reflectionGenerated = true
    } catch {
      // Non-fatal — milestone is still created without a reflection
    }
  }

  const milestone: EmotionalTimelineMilestone = {
    date: completedAt,
    emotion,
    score,
    futureMemoryId: input.futureMemory.id,
    goalId: input.goal.id,
    source: 'goal_completion',
    reflectionNote,
  }

  return { milestone, reflectionGenerated }
}
