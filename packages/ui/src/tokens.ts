import type { EmotionType } from '@memory-cinema/types'

export const emotionColorMap: Record<EmotionType, string> = {
  joy: 'amber',
  melancholy: 'blue',
  nostalgia: 'sepia',
  anticipation: 'violet',
  grief: 'slate',
  wonder: 'teal',
  love: 'rose',
}

export const emotionHexMap: Record<EmotionType, string> = {
  joy: '#f59e0b',
  melancholy: '#3b82f6',
  nostalgia: '#92400e',
  anticipation: '#8b5cf6',
  grief: '#64748b',
  wonder: '#14b8a6',
  love: '#f43f5e',
}

export const emotionGradientMap: Record<EmotionType, string> = {
  joy: 'from-amber-400 to-amber-600',
  melancholy: 'from-blue-400 to-blue-700',
  nostalgia: 'from-amber-800 to-stone-700',
  anticipation: 'from-violet-400 to-purple-700',
  grief: 'from-slate-400 to-slate-700',
  wonder: 'from-teal-300 to-cyan-600',
  love: 'from-rose-400 to-pink-600',
}

export function getEmotionColor(emotion: EmotionType): string {
  return emotionHexMap[emotion]
}

export function getEmotionGradient(emotion: EmotionType): string {
  return emotionGradientMap[emotion]
}
