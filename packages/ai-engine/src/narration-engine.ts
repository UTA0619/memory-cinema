import OpenAI from 'openai'
import type { NarrationScriptResult } from './types'
import type { EmotionType, CinematicStyle } from '@memory-cinema/types'

const STYLE_INSTRUCTIONS: Record<string, string> = {
  'vintage-super8': 'Write in a warm, nostalgic, intimate style. Short, evocative sentences.',
  'modern-minimalist':
    'Write in a clean, spare, contemplative style. Minimal words, maximum impact.',
  'cinematic-epic': 'Write in a grand, sweeping style. Poetic and dramatic.',
  'dreamy-soft-focus': 'Write in a gentle, dreamlike, lyrical style.',
  'black-white-noir': 'Write in a classic film noir voiceover style. Moody and atmospheric.',
  'vibrant-technicolor': 'Write in an energetic, joyful, vibrant style.',
  'raw-documentary': 'Write in a journalistic, observational, honest style.',
  'animated-watercolor': 'Write in a whimsical, storybook, gentle narrative style.',
}

export async function generateNarrationScript(
  client: OpenAI,
  memoryText: string,
  dominantEmotion: EmotionType,
  style: CinematicStyle,
  targetDurationSeconds: 60 | 300 = 60,
): Promise<NarrationScriptResult> {
  const wordsPerSecond = 2.5
  const targetWords = Math.round(targetDurationSeconds * wordsPerSecond)
  const narrativeStyle = targetDurationSeconds === 60 ? 'poetic' : 'journalistic'

  const styleInstructions = STYLE_INSTRUCTIONS[style] ?? STYLE_INSTRUCTIONS['cinematic-epic']

  const completion = await client.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are an award-winning documentary narrator.
${styleInstructions}
Write a voiceover script for a ${targetDurationSeconds}-second cinematic memory film.
Target approximately ${targetWords} words (spoken at ~2.5 words/second).
The dominant emotional tone is: ${dominantEmotion}.
Return ONLY the narration script text — no stage directions, no formatting, just the words to be spoken.`,
      },
      {
        role: 'user',
        content: memoryText,
      },
    ],
    temperature: 0.8,
    max_tokens: Math.round(targetWords * 1.5),
  })

  const script = completion.choices[0]?.message?.content?.trim() ?? ''
  const wordCount = script.split(/\s+/).length
  const estimatedDuration = wordCount / wordsPerSecond

  return {
    script,
    style: narrativeStyle,
    estimatedDurationSeconds: Math.round(estimatedDuration),
  }
}
