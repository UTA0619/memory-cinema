/* eslint-disable */
/**
 * AI Life Coach — weekly coaching prompts from future memory patterns.
 *
 * Analyses a user's future memories to identify recurring themes, emotional
 * patterns, and progress gaps, then synthesises personalised weekly coaching
 * prompts to keep them moving toward their visions.
 */

export interface FutureMemorySummary {
  id: string
  title: string
  description?: string
  intendedEmotion: string
  category: string
  targetDate?: string
  isUnlocked: boolean
  /** 0-100 if a comparison has been run */
  alignmentScore?: number
}

export interface LifeCoachInput {
  /** All future memories for the user (revealed + unrevealed) */
  futureMemories: FutureMemorySummary[]
  /** Optional user name for personalisation */
  userName?: string
  /**
   * ISO week string — the week for which coaching prompts are generated
   * (defaults to current week if omitted).
   */
  weekOf?: string
}

export interface CoachingPrompt {
  /** Short headline for the prompt card */
  headline: string
  /** Full coaching question / reflection prompt (1-3 sentences) */
  prompt: string
  /**
   * Which future memory category inspired this prompt
   * e.g. "career", "health", "relationships"
   */
  category: string
  /** Suggested action to take this week (optional) */
  suggestedAction?: string
}

export interface PatternInsight {
  /** Short name for the pattern, e.g. "Recurring fear of change" */
  name: string
  /** 1-2 sentence description */
  description: string
  /** Categories involved */
  categories: string[]
}

export interface LifeCoachResult {
  /** 3-5 coaching prompts for the week */
  weeklyPrompts: CoachingPrompt[]
  /** 1-3 overarching patterns detected across future memories */
  patterns: PatternInsight[]
  /** Motivational opening for the coaching session */
  openingMessage: string
  /** ISO week label, e.g. "2025-W20" */
  weekOf: string
  generatedAt: string
}

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------

function isoWeek(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7)
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

// ------------------------------------------------------------------
// Prompts
// ------------------------------------------------------------------

const SYSTEM_PROMPT = `You are a compassionate and insightful AI life coach who specialises in helping people connect their future visions with present-day actions.

Given a list of a user's "future memories" (dreams, goals, and visions they have written as if already achieved), identify patterns and generate weekly coaching prompts.

Respond with VALID JSON matching exactly this schema:
{
  "openingMessage": "<1-2 sentence warm, personalised opening for the week>",
  "patterns": [
    {
      "name": "<short pattern name>",
      "description": "<1-2 sentences>",
      "categories": ["<category>", ...]
    }
  ],
  "weeklyPrompts": [
    {
      "headline": "<short headline>",
      "prompt": "<full coaching question / reflection, 1-3 sentences>",
      "category": "<category>",
      "suggestedAction": "<optional concrete action for the week>"
    }
  ]
}

Rules:
- Generate exactly 3-5 weeklyPrompts
- Detect 1-3 patterns; be specific, not generic
- Each prompt should tie back to a real pattern or memory theme
- Prompts should be actionable and emotionally resonant
- Avoid clichés like "believe in yourself" — be specific to the user's goals
- If some memories are already revealed (is_unlocked: true), acknowledge progress`

function buildUserPrompt(input: LifeCoachInput): string {
  const name = input.userName ? `User: ${input.userName}\n\n` : ''
  const week = input.weekOf ?? isoWeek(new Date())

  const memorySummaries = input.futureMemories
    .map((m, i) => {
      const status = m.isUnlocked
        ? `[REVEALED${m.alignmentScore != null ? `, alignment ${m.alignmentScore}/100` : ''}]`
        : '[UNREVEALED]'
      return [
        `Memory ${i + 1} ${status}`,
        `  Title: "${m.title}"`,
        m.description ? `  Description: ${m.description}` : '',
        `  Category: ${m.category}`,
        `  Intended emotion: ${m.intendedEmotion}`,
        m.targetDate ? `  Target date: ${m.targetDate}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    })
    .join('\n\n')

  return `${name}Week: ${week}

## Future Memories (${input.futureMemories.length} total)

${memorySummaries}

Generate weekly coaching prompts based on these future memory patterns.`
}

// ------------------------------------------------------------------
// Public API
// ------------------------------------------------------------------

export async function generateLifeCoachPrompts(input: LifeCoachInput): Promise<LifeCoachResult> {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) throw new Error('OPENAI_API_KEY is not set')

  if (!input.futureMemories.length) {
    throw new Error('At least one future memory is required')
  }

  const weekOf = input.weekOf ?? isoWeek(new Date())

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: buildUserPrompt(input) },
      ],
      temperature: 0.8,
      response_format: { type: 'json_object' },
      max_tokens: 1500,
    }),
  })

  if (response.status === 429) {
    throw Object.assign(new Error('OpenAI rate limited'), { retryable: true })
  }
  if (!response.ok) throw new Error(`OpenAI API error: ${response.status}`)

  const json = (await response.json()) as {
    choices: Array<{ message: { content: string } }>
  }

  const content = json.choices[0]?.message?.content
  if (!content) throw new Error('Empty response from GPT-4o')

  const parsed = JSON.parse(content) as Omit<LifeCoachResult, 'weekOf' | 'generatedAt'>
  if (!Array.isArray(parsed.weeklyPrompts) || !Array.isArray(parsed.patterns)) {
    throw new Error('Invalid life coach response structure')
  }

  return {
    ...parsed,
    weekOf,
    generatedAt: new Date().toISOString(),
  }
}
