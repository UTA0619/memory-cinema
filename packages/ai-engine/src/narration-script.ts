/**
 * Narration script generator.
 * Generates a multi-line narration script from memory scenes using GPT-4o,
 * supporting three distinct stylistic tones.
 */

import OpenAI from 'openai';

export type NarrationStyle = 'cinematic' | 'intimate' | 'epic';

export interface SceneInput {
  /** Brief scene description */
  description: string;
  /** Dominant emotion for the scene */
  emotion?: string;
  /** Scene duration in seconds */
  durationSeconds?: number;
}

export interface NarrationScript {
  /** One narration line per scene */
  lines: string[];
  /** Rough total spoken duration estimate in seconds */
  estimatedDurationSeconds: number;
}

/**
 * Average speaking pace: 130 words per minute.
 */
const WORDS_PER_SECOND = 130 / 60;

const STYLE_SYSTEM_PROMPTS: Record<NarrationStyle, string> = {
  cinematic: `You are a master screenwriter crafting narration for a sweeping cinematic film.
Your tone is grand, evocative, and visually rich — painting each scene with vivid imagery and
emotional depth. Use measured, deliberate phrasing. Channel directors like Terrence Malick and
David Lean. Each line should feel like it belongs on the silver screen.`,

  intimate: `You are writing a personal, heartfelt voiceover for a home memory film.
Your tone is warm, tender, and conversational — as if whispering directly to a loved one.
Speak in first or second person. Use simple, honest language that captures the quiet beauty
of ordinary moments. Channel the intimacy of a handwritten letter.`,

  epic: `You are a narrator for an epic, triumphant documentary about human achievement and resilience.
Your tone is bold, powerful, and inspiring — building momentum with each line. Use strong verbs,
rhetorical rhythm, and soaring imagery. Channel the energy of Hans Zimmer's music put into words.
Make the audience feel that every moment shown is momentous.`,
};

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Generates a narration script for the provided scenes in the requested style.
 * Calls GPT-4o and returns one narration line per scene along with an
 * estimated total spoken duration.
 */
export async function generateNarrationScript(
  scenes: SceneInput[],
  style: NarrationStyle,
): Promise<NarrationScript> {
  if (scenes.length === 0) {
    return { lines: [], estimatedDurationSeconds: 0 };
  }

  const systemPrompt = STYLE_SYSTEM_PROMPTS[style];

  const sceneList = scenes
    .map(
      (s, i) =>
        `Scene ${i + 1}: ${s.description}${s.emotion ? ` [emotion: ${s.emotion}]` : ''}${
          s.durationSeconds ? ` [duration: ${s.durationSeconds}s]` : ''
        }`,
    )
    .join('\n');

  const userPrompt = `Write exactly ${scenes.length} narration line(s) — one per scene — for the following scenes.
Return ONLY a JSON object with the key "lines" containing an array of strings. No markdown, no extra text.

${sceneList}`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.8,
  });

  const raw = completion.choices[0]?.message?.content ?? '{}';

  let parsed: { lines?: unknown };
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`Failed to parse GPT-4o narration response: ${raw}`);
  }

  if (!Array.isArray(parsed.lines)) {
    throw new Error(`GPT-4o response missing "lines" array: ${raw}`);
  }

  const lines: string[] = parsed.lines.map((l: unknown) => String(l));

  // Pad or trim to match scene count
  while (lines.length < scenes.length) lines.push('');
  const finalLines = lines.slice(0, scenes.length);

  const totalWords = finalLines.reduce((sum, line) => {
    return sum + line.split(/\s+/).filter(Boolean).length;
  }, 0);

  const estimatedDurationSeconds = Math.ceil(totalWords / WORDS_PER_SECOND);

  console.log(
    JSON.stringify({
      level: 'info',
      msg: 'narration_script_generated',
      style,
      sceneCount: scenes.length,
      totalWords,
      estimatedDurationSeconds,
    }),
  );

  return { lines: finalLines, estimatedDurationSeconds };
}
