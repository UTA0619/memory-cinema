import { z } from 'zod'

export const EMOTION_LABELS = [
  'joy',
  'sadness',
  'nostalgia',
  'love',
  'grief',
  'pride',
  'wonder',
] as const

export const EmotionSchema = z.enum(EMOTION_LABELS)
export type Emotion = z.infer<typeof EmotionSchema>

/** Hex color for each emotion — drives the cinematic color palette */
export const EMOTION_COLORS: Record<Emotion, string> = {
  joy: '#F5C518',       // warm gold
  sadness: '#4A90D9',   // muted blue
  nostalgia: '#C8956C', // sepia amber
  love: '#E84393',      // deep rose
  grief: '#6B7280',     // ash grey
  pride: '#8B5CF6',     // violet
  wonder: '#10B981',    // emerald
}

export const EmotionAnalysisSchema = z.object({
  emotions: z.array(EmotionSchema),
  primaryEmotion: EmotionSchema,
  confidence: z.number().min(0).max(1),
  rationale: z.string(),
})

export type EmotionAnalysis = z.infer<typeof EmotionAnalysisSchema>

/** Stored in the database `memories.emotion_scores` JSONB column */
export const EmotionScoresSchema = z.record(EmotionSchema, z.number().min(0).max(1))
export type EmotionScores = z.infer<typeof EmotionScoresSchema>
