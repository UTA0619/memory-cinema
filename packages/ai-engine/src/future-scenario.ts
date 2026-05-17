/**
 * AI-powered future scenario generation using GPT-4o.
 *
 * Given a user's future memory (title, description, intended emotion,
 * category, vision images), generates a 5-scene cinematic scenario with:
 * - A narrative script describing the imagined future
 * - Per-scene image generation prompts for Replicate SDXL
 * - Narration lines for each scene (fed to ElevenLabs)
 */

// ------------------------------------------------------------------
// Types
// ------------------------------------------------------------------

export interface FutureScenarioInput {
  title: string
  description?: string
  category: string
  intendedEmotion: string
  targetDate?: string           // YYYY-MM-DD
  visionImages?: Array<{ url: string; caption?: string }>
  style?: string                // cinematic style preset
  userContext?: string          // optional life context for personalization
}

export interface GeneratedScene {
  sceneIndex: number
  imagePrompt: string           // SDXL prompt for Replicate
  narration: string             // text for ElevenLabs
  visualDescription: string     // human-readable description
  durationSeconds: number
}

export interface FutureScenarioResult {
  script: string                // Full narrative text
  scenes: GeneratedScene[]
  emotionalArc: string          // e.g. "anticipation → joy → peace"
  musicMood: string             // suggested music mood for track selection
  generatedAt: string           // ISO timestamp
}

// ------------------------------------------------------------------
// Prompt templates
// ------------------------------------------------------------------

const SYSTEM_PROMPT = `You are a visionary cinematographer and storyteller who specializes in
creating emotionally resonant cinematic visions of people's future goals and dreams.

Your task is to generate a 5-scene cinematic scenario for a "Future Memory" — an imagined
future moment the user wants to make real. Each scene should feel like a vivid movie trailer
moment: specific, sensory, emotionally charged.

Output valid JSON matching this exact schema:
{
  "script": "<2-3 paragraph narrative describing the future as if it has already happened>",
  "emotionalArc": "<e.g. 'anticipation → joy → peace'>",
  "musicMood": "<e.g. 'uplifting orchestral', 'tender acoustic', 'epic cinematic'>",
  "scenes": [
    {
      "sceneIndex": 0,
      "imagePrompt": "<detailed SDXL prompt, cinematic style, golden hour lighting, specific details>",
      "narration": "<1-2 sentences of voiceover narration for this scene>",
      "visualDescription": "<1 sentence describing what the viewer sees>",
      "durationSeconds": <3-6>
    }
    // ... 4 more scenes
  ]
}

Rules:
- Make the scenario specific to the user's goal/dream — avoid generic platitudes
- Image prompts must include: subject, action, lighting, mood, cinematic style, camera angle
- Narration should be warm, personal, second-person ("You remember the moment...")
- Emotional arc should build: start with aspiration, peak at achievement, resolve in peace
- Total duration across all scenes should be 20-30 seconds`

function buildUserPrompt(input: FutureScenarioInput): string {
  const parts = [`Future Memory: "${input.title}"`]
  if (input.description) parts.push(`Description: ${input.description}`)
  parts.push(`Category: ${input.category}`)
  parts.push(`Intended emotion when achieved: ${input.intendedEmotion}`)
  if (input.targetDate) parts.push(`Target date: ${input.targetDate}`)
  if (input.style) parts.push(`Cinematic style: ${input.style}`)
  if (input.userContext) parts.push(`User context: ${input.userContext}`)
  if (input.visionImages && input.visionImages.length > 0) {
    const captions = input.visionImages
      .filter((img) => img.caption)
      .map((img) => `- "${img.caption}"`)
      .join('\n')
    if (captions) parts.push(`Vision board captions:\n${captions}`)
  }
  return parts.join('\n')
}

// ------------------------------------------------------------------
// Public API
// ------------------------------------------------------------------

/**
 * Generates a 5-scene cinematic scenario for a future memory using GPT-4o.
 *
 * This function is designed to be called from a "use step" context in a
 * Vercel Workflow so it is independently retried on transient OpenAI errors.
 */
export async function generateFutureScenario(
  input: FutureScenarioInput,
): Promise<FutureScenarioResult> {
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
      temperature: 0.85,
      response_format: { type: 'json_object' },
      max_tokens: 2000,
    }),
  })

  if (response.status === 429) {
    throw Object.assign(new Error('OpenAI rate limited'), { retryable: true })
  }
  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`)
  }

  const json = (await response.json()) as {
    choices: Array<{ message: { content: string } }>
  }

  const content = json.choices[0]?.message?.content
  if (!content) throw new Error('Empty response from GPT-4o')

  let parsed: Omit<FutureScenarioResult, 'generatedAt'>
  try {
    parsed = JSON.parse(content) as typeof parsed
  } catch {
    throw new Error(`Failed to parse GPT-4o JSON response: ${content.slice(0, 200)}`)
  }

  if (!parsed.scenes || parsed.scenes.length === 0) {
    throw new Error('GPT-4o returned no scenes')
  }

  return {
    ...parsed,
    generatedAt: new Date().toISOString(),
  }
}
