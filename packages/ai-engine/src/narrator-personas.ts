/* eslint-disable */
/**
 * Narrator persona library.
 * Defines 8 distinct narrator personas that shape the tone, pacing,
 * and voice selection for AI narration generation.
 */

import type { VoiceEmotion } from './voice-selector'

export type PersonaId =
  | 'cinematic-epic'
  | 'intimate-whisper'
  | 'documentary-serious'
  | 'nostalgic-warm'
  | 'dramatic-thriller'
  | 'uplifting-coach'
  | 'poetic-dreamy'
  | 'playful-comedy'

export interface NarratorPersona {
  /** Unique persona identifier */
  id: PersonaId
  /** Human-readable display name */
  displayName: string
  /** Short description of the persona's character */
  description: string
  /** Modifier appended to the base system prompt during script generation */
  systemPromptModifier: string
  /** Preferred ElevenLabs voice ID for this persona */
  defaultVoiceId: string
  /** Emotions this persona best amplifies */
  emotionAffinity: VoiceEmotion[]
  /** Relative speaking speed: 0.7 = slower, 1.0 = normal, 1.3 = faster */
  speed: number
  /** ElevenLabs voice stability [0, 1]: higher = more consistent */
  stability: number
}

export const NARRATOR_PERSONAS: NarratorPersona[] = [
  {
    id: 'cinematic-epic',
    displayName: 'Cinematic Epic',
    description:
      'A grand, sweeping narrator in the tradition of Hollywood blockbusters. Builds tension and grandeur with every word.',
    systemPromptModifier:
      'Write with cinematic grandeur. Use sweeping, powerful language, dramatic pauses implied by em-dashes, and vivid imagery that places the listener inside a Hollywood epic. Favor strong, active verbs.',
    defaultVoiceId: 'TxGEqnHWrfWFTfGW9XjX', // Josh
    emotionAffinity: ['epic', 'dramatic', 'anticipation'],
    speed: 0.9,
    stability: 0.7,
  },
  {
    id: 'intimate-whisper',
    displayName: 'Intimate Whisper',
    description:
      'A tender, personal narrator who speaks directly to the heart. Like a letter to a loved one.',
    systemPromptModifier:
      'Write in a warm, intimate second-person voice as if whispering to someone you love. Use simple, honest language. Embrace quiet moments and gentle observations. Avoid grandiosity — beauty lives in the small details.',
    defaultVoiceId: 'EXAVITQu4vr4xnSDxMaL', // Bella
    emotionAffinity: ['intimate', 'love', 'nostalgia'],
    speed: 0.85,
    stability: 0.85,
  },
  {
    id: 'documentary-serious',
    displayName: 'Documentary Serious',
    description:
      'A measured, authoritative narrator in the style of prestige documentaries. Factual yet emotionally resonant.',
    systemPromptModifier:
      'Write with the gravitas of a prestige documentary narrator. Be measured and deliberate. Ground emotional observations in specifics. Use third-person perspective. Channel the tone of Ken Burns or David Attenborough.',
    defaultVoiceId: 'pNInz6obpgDQGcFmaJgB', // Adam
    emotionAffinity: ['melancholy', 'wonder', 'grief'],
    speed: 0.88,
    stability: 0.9,
  },
  {
    id: 'nostalgic-warm',
    displayName: 'Nostalgic Warm',
    description:
      'A comforting narrator drenched in golden-hour nostalgia. Makes the past feel present and precious.',
    systemPromptModifier:
      'Write with warm, nostalgic tenderness. Use soft, sensory language that evokes smell, sound, and texture. Embrace sentimentality without cliché. Channel the feeling of finding an old photograph that makes you smile through tears.',
    defaultVoiceId: 'ErXwobaYiN019PkySvjV', // Antoni
    emotionAffinity: ['nostalgia', 'love', 'melancholy'],
    speed: 0.9,
    stability: 0.8,
  },
  {
    id: 'dramatic-thriller',
    displayName: 'Dramatic Thriller',
    description:
      'A suspenseful narrator who turns every memory into a gripping story. Short, punchy sentences; building tension.',
    systemPromptModifier:
      'Write with the tension of a thriller screenplay. Use short, punchy sentences that build momentum. Create suspense even in joyful moments. Employ strategic repetition and dramatic irony. Every scene should feel like it matters urgently.',
    defaultVoiceId: 'VR6AewLTigWG4xSOukaG', // Arnold
    emotionAffinity: ['dramatic', 'anticipation', 'grief'],
    speed: 1.0,
    stability: 0.65,
  },
  {
    id: 'uplifting-coach',
    displayName: 'Uplifting Coach',
    description:
      'An energetic, motivational narrator who finds triumph in every moment. Celebrates life with infectious enthusiasm.',
    systemPromptModifier:
      'Write with infectious optimism and motivational energy. Find the victory in every moment — big and small. Use inclusive, empowering language. Think of the best life coach and most enthusiastic friend rolled into one. Every line should make the listener feel capable of anything.',
    defaultVoiceId: 'yoZ06aMxZJJ28mfd3POQ', // Sam
    emotionAffinity: ['joy', 'anticipation', 'wonder'],
    speed: 1.1,
    stability: 0.6,
  },
  {
    id: 'poetic-dreamy',
    displayName: 'Poetic Dreamy',
    description:
      'A lyrical, metaphor-rich narrator who transforms memories into poetry. Floaty, impressionistic, beautiful.',
    systemPromptModifier:
      'Write with the lyrical quality of spoken-word poetry. Use metaphor, alliteration, and unexpected imagery. Let sentences breathe with rhythm. Blur the line between memory and dream. Think of a poet who sees the cosmic in the everyday.',
    defaultVoiceId: '21m00Tcm4TlvDq8ikWAM', // Rachel
    emotionAffinity: ['wonder', 'love', 'melancholy'],
    speed: 0.82,
    stability: 0.75,
  },
  {
    id: 'playful-comedy',
    displayName: 'Playful Comedy',
    description:
      'A light, witty narrator who finds humor and delight in every scene. Warm, self-aware, and never mean-spirited.',
    systemPromptModifier:
      'Write with warmth and gentle wit. Find the amusing, absurd, or delightfully awkward angle in every scene. Use self-aware humor and affectionate observations. Think of a brilliant best friend who can make you laugh about anything while still making you feel the love underneath.',
    defaultVoiceId: 'MF3mGyEYCl7XYWbV9V6O', // Elli
    emotionAffinity: ['joy', 'intimate', 'anticipation'],
    speed: 1.05,
    stability: 0.55,
  },
]

/**
 * Returns the persona matching the given ID, or undefined if not found.
 */
export function getPersona(id: PersonaId): NarratorPersona | undefined {
  return NARRATOR_PERSONAS.find((p) => p.id === id)
}

/**
 * Returns all 8 narrator personas.
 */
export function getAllPersonas(): NarratorPersona[] {
  return NARRATOR_PERSONAS
}

/**
 * Returns the best persona for a given emotion.
 * Selects the first persona whose emotionAffinity includes the emotion.
 * Falls back to 'cinematic-epic' if no match is found.
 */
export function selectPersonaForEmotion(emotion: VoiceEmotion): NarratorPersona {
  const match = NARRATOR_PERSONAS.find((p) => p.emotionAffinity.includes(emotion))
  return match ?? (NARRATOR_PERSONAS.find((p) => p.id === 'cinematic-epic') as NarratorPersona)
}
