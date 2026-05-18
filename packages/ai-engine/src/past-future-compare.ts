/* eslint-disable */
/**
 * Past-prediction vs reality comparison renderer.
 *
 * Given a revealed future memory and a matching past memory, GPT-4o
 * produces a structured side-by-side comparison narrative — surfacing
 * what the user imagined vs what actually happened.
 */

export interface PastFutureCompareInput {
  /** The future memory that has now been revealed */
  futureMemory: {
    id: string
    title: string
    description?: string
    intendedEmotion: string
    category: string
    targetDate?: string
    letterText?: string
  }
  /** The real past memory that corresponds to the outcome */
  pastMemory: {
    id: string
    title: string
    description?: string
    date?: string
    dominantEmotion?: string
    location?: string
  }
  /** Optional user name for personalisation */
  userName?: string
}

export interface ComparisonDimension {
  /** Short label, e.g. "Emotion", "Outcome", "Setting" */
  label: string
  /** What the future-self predicted / hoped for */
  prediction: string
  /** What actually happened */
  reality: string
  /** Brief GPT synthesis: aligned / exceeded / diverged */
  verdict: 'aligned' | 'exceeded' | 'diverged' | 'unknown'
}

export interface PastFutureCompareResult {
  /** One-paragraph narrative framing the comparison */
  overallNarrative: string
  /** Structured per-dimension breakdown */
  dimensions: ComparisonDimension[]
  /** 0-100 score: how closely reality matched the prediction */
  alignmentScore: number
  /** A single inspiring take-away sentence */
  insight: string
  generatedAt: string
}

// ------------------------------------------------------------------
// Prompts
// ------------------------------------------------------------------

const SYSTEM_PROMPT = `You are a thoughtful life-reflection coach who helps people compare their past visions of the future with what actually happened.

Given a "future memory" (what the user imagined/hoped) and a "past memory" (what actually occurred), produce a rich comparison.

Respond with VALID JSON matching exactly this schema:
{
  "overallNarrative": "<1-2 paragraph narrative comparing prediction vs reality>",
  "dimensions": [
    {
      "label": "<dimension name>",
      "prediction": "<what was imagined>",
      "reality": "<what actually happened>",
      "verdict": "aligned" | "exceeded" | "diverged" | "unknown"
    }
  ],
  "alignmentScore": <integer 0-100>,
  "insight": "<single inspiring sentence>"
}

Always include these dimensions if data is available: Emotion, Outcome, Setting/Location, Timing.
Add 1-2 more dimensions based on the specific content.
Be compassionate — divergence is not failure, it is growth.`

function buildUserPrompt(input: PastFutureCompareInput): string {
  const name = input.userName ? `User: ${input.userName}\n\n` : ''

  const fm = input.futureMemory
  const pm = input.pastMemory

  const futureSection = [
    `Title: "${fm.title}"`,
    fm.description ? `Description: ${fm.description}` : '',
    `Intended emotion: ${fm.intendedEmotion}`,
    `Category: ${fm.category}`,
    fm.targetDate ? `Target date: ${fm.targetDate}` : '',
    fm.letterText ? `Letter to future self:\n${fm.letterText}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  const pastSection = [
    `Title: "${pm.title}"`,
    pm.description ? `Description: ${pm.description}` : '',
    pm.date ? `Date: ${pm.date}` : '',
    pm.dominantEmotion ? `Dominant emotion: ${pm.dominantEmotion}` : '',
    pm.location ? `Location: ${pm.location}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  return `${name}## FUTURE MEMORY (the prediction / dream)
${futureSection}

## PAST MEMORY (what actually happened)
${pastSection}

Compare these two memories and produce the structured analysis.`
}

// ------------------------------------------------------------------
// Public API
// ------------------------------------------------------------------

export async function generatePastFutureComparison(
  input: PastFutureCompareInput,
): Promise<PastFutureCompareResult> {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) throw new Error('OPENAI_API_KEY is not set')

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
      temperature: 0.7,
      response_format: { type: 'json_object' },
      max_tokens: 1200,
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

  const parsed = JSON.parse(content) as PastFutureCompareResult
  if (!parsed.overallNarrative || !Array.isArray(parsed.dimensions)) {
    throw new Error('Invalid comparison response structure')
  }

  // Clamp alignmentScore to 0-100
  parsed.alignmentScore = Math.max(0, Math.min(100, parsed.alignmentScore ?? 50))

  return {
    ...parsed,
    generatedAt: new Date().toISOString(),
  }
}
