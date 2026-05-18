/* eslint-disable */
/**
 * Letter-to-future-self narration generator.
 *
 * Generates a warm, personal letter from the user's present self
 * to their future self — designed to be read aloud as narration
 * over a Future Memory cinematic render.
 */

export interface LetterNarrationInput {
  /** The future memory context */
  futureMemoryTitle: string
  futureMemoryDescription?: string
  intendedEmotion: string
  targetDate?: string // YYYY-MM-DD
  category: string
  /** Optional: key milestones the user has already noted */
  milestones?: string[]
  /** Optional: user's name for personalization */
  userName?: string
  /** Desired letter length in words (default: 150) */
  targetWords?: number
}

export interface LetterNarrationResult {
  /** Full letter text — suitable for display as text */
  letterText: string
  /** Letter broken into narration lines for scene-by-scene ElevenLabs synthesis */
  narrationLines: string[]
  /** Estimated read time in seconds at 140 WPM */
  estimatedReadSeconds: number
  generatedAt: string
}

// ------------------------------------------------------------------
// Prompt
// ------------------------------------------------------------------

const SYSTEM_PROMPT = `You are a compassionate writer who helps people write letters to their future selves.
Write in warm, personal, second-person voice ("Dear future me...").

The letter should:
1. Acknowledge where the person is NOW (present moment, working toward the goal)
2. Express hope, encouragement, and specific wishes for the future
3. End with a powerful, emotionally resonant closing line that captures the intended emotion
4. Feel like a real letter — conversational, personal, not generic

Format your response as JSON:
{
  "letterText": "<full letter as single text block>",
  "narrationLines": ["<line 1>", "<line 2>", ..., "<line N>"]
}

Split narrationLines at natural sentence boundaries — each line should be
1-2 sentences and take 4-8 seconds to read aloud at a measured pace.`

function buildUserPrompt(input: LetterNarrationInput): string {
  const name = input.userName ? `Name: ${input.userName}\n` : ''
  const targetWords = input.targetWords ?? 150
  const dateStr = input.targetDate ? `Target date: ${input.targetDate}\n` : ''
  const milestones = input.milestones?.length
    ? `Key milestones noted:\n${input.milestones.map((m) => `- ${m}`).join('\n')}\n`
    : ''

  return `${name}Future goal/dream: "${input.futureMemoryTitle}"
${input.futureMemoryDescription ? `More context: ${input.futureMemoryDescription}\n` : ''}Category: ${input.category}
Intended emotion when achieved: ${input.intendedEmotion}
${dateStr}${milestones}
Target letter length: approximately ${targetWords} words.
Write a letter-to-future-self narration for this future memory cinematic.`
}

// ------------------------------------------------------------------
// Public API
// ------------------------------------------------------------------

export async function generateLetterNarration(
  input: LetterNarrationInput,
): Promise<LetterNarrationResult> {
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
      temperature: 0.9,
      response_format: { type: 'json_object' },
      max_tokens: 1000,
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

  const parsed = JSON.parse(content) as { letterText: string; narrationLines: string[] }
  if (!parsed.letterText || !parsed.narrationLines?.length) {
    throw new Error('Invalid letter narration response structure')
  }

  // Estimate read time at 140 WPM
  const wordCount = parsed.letterText.split(/\s+/).length
  const estimatedReadSeconds = Math.ceil((wordCount / 140) * 60)

  return {
    letterText: parsed.letterText,
    narrationLines: parsed.narrationLines,
    estimatedReadSeconds,
    generatedAt: new Date().toISOString(),
  }
}
