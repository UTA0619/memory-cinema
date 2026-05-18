/* eslint-disable */
/**
 * Voice selection engine.
 * Maintains a curated catalog of ElevenLabs voices and selects the best
 * match based on scene emotion and optional user preference.
 */

export type VoiceGender = 'male' | 'female' | 'neutral'

export type VoiceEmotion =
  | 'joy'
  | 'melancholy'
  | 'nostalgia'
  | 'anticipation'
  | 'grief'
  | 'wonder'
  | 'love'
  | 'epic'
  | 'intimate'
  | 'dramatic'

export interface VoiceConfig {
  id: string
  name: string
  gender: VoiceGender
  emotionAffinity: VoiceEmotion[]
  description: string
}

/**
 * Curated catalog of 10 ElevenLabs voices.
 * IDs reference real ElevenLabs pre-made voices.
 */
export const VOICE_CATALOG: VoiceConfig[] = [
  {
    id: '21m00Tcm4TlvDq8ikWAM',
    name: 'Rachel',
    gender: 'female',
    emotionAffinity: ['intimate', 'nostalgia', 'love', 'melancholy'],
    description: 'Warm, conversational American female voice. Perfect for personal memories.',
  },
  {
    id: 'AZnzlk1XvdvUeBnXmlld',
    name: 'Domi',
    gender: 'female',
    emotionAffinity: ['joy', 'anticipation', 'wonder'],
    description:
      'Strong, confident female voice with expressive range. Great for uplifting scenes.',
  },
  {
    id: 'EXAVITQu4vr4xnSDxMaL',
    name: 'Bella',
    gender: 'female',
    emotionAffinity: ['intimate', 'love', 'melancholy', 'grief'],
    description: 'Soft, soothing female voice suited to tender emotional moments.',
  },
  {
    id: 'ErXwobaYiN019PkySvjV',
    name: 'Antoni',
    gender: 'male',
    emotionAffinity: ['nostalgia', 'wonder', 'intimate'],
    description: 'Well-rounded male voice with a warm, reflective quality.',
  },
  {
    id: 'MF3mGyEYCl7XYWbV9V6O',
    name: 'Elli',
    gender: 'female',
    emotionAffinity: ['joy', 'anticipation', 'love'],
    description: 'Youthful, enthusiastic female voice for energetic, joyful scenes.',
  },
  {
    id: 'TxGEqnHWrfWFTfGW9XjX',
    name: 'Josh',
    gender: 'male',
    emotionAffinity: ['epic', 'dramatic', 'anticipation'],
    description: 'Deep, resonant male voice. Ideal for epic and dramatic narration.',
  },
  {
    id: 'VR6AewLTigWG4xSOukaG',
    name: 'Arnold',
    gender: 'male',
    emotionAffinity: ['epic', 'dramatic', 'grief'],
    description: 'Powerful, authoritative male voice for dramatic and epic scenes.',
  },
  {
    id: 'pNInz6obpgDQGcFmaJgB',
    name: 'Adam',
    gender: 'male',
    emotionAffinity: ['nostalgia', 'melancholy', 'grief', 'wonder'],
    description: 'Deep, thoughtful male voice with gravitas. Well-suited to reflective narration.',
  },
  {
    id: 'yoZ06aMxZJJ28mfd3POQ',
    name: 'Sam',
    gender: 'male',
    emotionAffinity: ['joy', 'anticipation', 'epic'],
    description: 'Raspy, energetic male voice with broad emotional range.',
  },
  {
    id: 'jsCqWAovK2LkecY7zXl4',
    name: 'Freya',
    gender: 'female',
    emotionAffinity: ['dramatic', 'wonder', 'epic', 'anticipation'],
    description: 'Compelling, theatrical female voice for cinematic and dramatic content.',
  },
]

/**
 * Returns the full voice catalog.
 */
export function getVoiceCatalog(): VoiceConfig[] {
  return VOICE_CATALOG
}

/**
 * Selects the best voice for a given emotion.
 * If `preferredVoiceId` is supplied and exists in the catalog, it is returned
 * regardless of emotion affinity. Otherwise the first voice whose emotionAffinity
 * includes the requested emotion is returned; if no match exists, the first voice
 * in the catalog is returned as a safe default.
 */
export function selectVoice(emotion: VoiceEmotion, preferredVoiceId?: string): VoiceConfig {
  if (preferredVoiceId) {
    const preferred = VOICE_CATALOG.find((v) => v.id === preferredVoiceId)
    if (preferred) {
      return preferred
    }
  }

  const match = VOICE_CATALOG.find((v) => v.emotionAffinity.includes(emotion))
  if (match) {
    return match
  }

  // Safe fallback
  return VOICE_CATALOG[0]
}
