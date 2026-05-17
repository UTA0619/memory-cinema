import * as React from 'react'
import { cn } from '../lib/utils'
import type { EmotionType } from '@memory-cinema/types'

const EMOTION_CONFIG: Record<EmotionType, { label: string; color: string; bg: string }> = {
  joy: { label: 'Joy', color: 'text-emotion-joy', bg: 'bg-emotion-joy/10 border-emotion-joy/30' },
  melancholy: {
    label: 'Melancholy',
    color: 'text-emotion-melancholy',
    bg: 'bg-emotion-melancholy/10 border-emotion-melancholy/30',
  },
  nostalgia: {
    label: 'Nostalgia',
    color: 'text-emotion-nostalgia',
    bg: 'bg-emotion-nostalgia/10 border-emotion-nostalgia/30',
  },
  anticipation: {
    label: 'Anticipation',
    color: 'text-emotion-anticipation',
    bg: 'bg-emotion-anticipation/10 border-emotion-anticipation/30',
  },
  grief: {
    label: 'Grief',
    color: 'text-emotion-grief',
    bg: 'bg-emotion-grief/10 border-emotion-grief/30',
  },
  wonder: {
    label: 'Wonder',
    color: 'text-emotion-wonder',
    bg: 'bg-emotion-wonder/10 border-emotion-wonder/30',
  },
  love: {
    label: 'Love',
    color: 'text-emotion-love',
    bg: 'bg-emotion-love/10 border-emotion-love/30',
  },
}

interface EmotionBadgeProps {
  emotion: EmotionType
  className?: string
}

export function EmotionBadge({ emotion, className }: EmotionBadgeProps) {
  const config = EMOTION_CONFIG[emotion]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        config.bg,
        config.color,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', `bg-current`)} />
      {config.label}
    </span>
  )
}
