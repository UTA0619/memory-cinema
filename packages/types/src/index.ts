import { z } from 'zod'

// ============================================================
// ENUMS — must stay in sync with packages/database migrations
// ============================================================

export const EmotionTypeSchema = z.enum([
  'joy',
  'melancholy',
  'nostalgia',
  'anticipation',
  'grief',
  'wonder',
  'love',
])
export type EmotionType = z.infer<typeof EmotionTypeSchema>

export const PrivacyLevelSchema = z.enum(['public', 'friends', 'private'])
export type PrivacyLevel = z.infer<typeof PrivacyLevelSchema>

export const CinematicStyleSchema = z.enum([
  'vintage',
  'noir',
  'epic',
  'documentary',
  'dreamlike',
  'thriller',
  'romance',
  'comedy',
])
export type CinematicStyle = z.infer<typeof CinematicStyleSchema>

export const RenderFormatSchema = z.enum([
  'movie_trailer',
  'documentary',
  'emotional_timeline',
  'future_memory',
])
export type RenderFormat = z.infer<typeof RenderFormatSchema>

export const RenderJobStatusSchema = z.enum([
  'queued',
  'processing',
  'completed',
  'failed',
  'cancelled',
])
export type RenderJobStatus = z.infer<typeof RenderJobStatusSchema>

export const SubscriptionTierSchema = z.enum(['free', 'plus', 'pro'])
export type SubscriptionTier = z.infer<typeof SubscriptionTierSchema>

export const SubscriptionStatusSchema = z.enum([
  'active',
  'past_due',
  'cancelled',
  'trialing',
  'paused',
])
export type SubscriptionStatus = z.infer<typeof SubscriptionStatusSchema>

// ============================================================
// DOMAIN MODELS
// ============================================================

export const UserProfileSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  displayName: z.string().nullable(),
  avatarUrl: z.string().url().nullable(),
  subscriptionTier: SubscriptionTierSchema,
  onboardingCompletedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})
export type UserProfile = z.infer<typeof UserProfileSchema>

export const MemorySchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string().min(1).max(255),
  content: z.string().min(1),
  memoryDate: z.string().nullable(),
  location: z.string().nullable(),
  privacyLevel: PrivacyLevelSchema,
  dominantEmotion: EmotionTypeSchema.nullable(),
  emotionScores: z.record(EmotionTypeSchema, z.number().min(0).max(1)).nullable(),
  emotionConfidence: z.number().min(0).max(1).nullable(),
  tags: z.array(z.string()),
  isFutureMemory: z.boolean(),
  futureUnlockAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})
export type Memory = z.infer<typeof MemorySchema>

export const CreateMemorySchema = MemorySchema.pick({
  title: true,
  content: true,
  memoryDate: true,
  location: true,
  privacyLevel: true,
  tags: true,
  isFutureMemory: true,
  futureUnlockAt: true,
})
export type CreateMemoryInput = z.infer<typeof CreateMemorySchema>

export const SceneSchema = z.object({
  id: z.string().uuid(),
  memoryId: z.string().uuid(),
  userId: z.string().uuid(),
  sceneOrder: z.number().int().min(1),
  visualDescription: z.string(),
  emotionalBeat: EmotionTypeSchema,
  cameraAngle: z.string(),
  colorPalette: z.array(z.string()).length(3),
  musicMood: z.string(),
  durationSeconds: z.number().int().min(3).max(20),
  generatedImageUrl: z.string().url().nullable(),
  imagePrompt: z.string().nullable(),
  createdAt: z.string().datetime(),
})
export type Scene = z.infer<typeof SceneSchema>

export const RenderJobSchema = z.object({
  id: z.string().uuid(),
  memoryId: z.string().uuid(),
  userId: z.string().uuid(),
  status: RenderJobStatusSchema,
  format: RenderFormatSchema,
  style: CinematicStyleSchema,
  outputUrl: z.string().url().nullable(),
  thumbnailUrl: z.string().url().nullable(),
  durationSeconds: z.number().int().nullable(),
  fileSizeBytes: z.number().int().nullable(),
  errorMessage: z.string().nullable(),
  progressPct: z.number().int().min(0).max(100),
  startedAt: z.string().datetime().nullable(),
  completedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})
export type RenderJob = z.infer<typeof RenderJobSchema>

export const CreateRenderJobSchema = z.object({
  memoryId: z.string().uuid(),
  format: RenderFormatSchema,
  style: CinematicStyleSchema.default('epic'),
})
export type CreateRenderJobInput = z.infer<typeof CreateRenderJobSchema>

export const SubscriptionSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  tier: SubscriptionTierSchema,
  status: SubscriptionStatusSchema,
  stripeCustomerId: z.string().nullable(),
  stripeSubscriptionId: z.string().nullable(),
  currentPeriodStart: z.string().datetime().nullable(),
  currentPeriodEnd: z.string().datetime().nullable(),
  cancelAtPeriodEnd: z.boolean(),
  cancelledAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})
export type Subscription = z.infer<typeof SubscriptionSchema>

export const ShareLinkSchema = z.object({
  id: z.string().uuid(),
  renderJobId: z.string().uuid(),
  userId: z.string().uuid(),
  slug: z.string().min(6).max(64),
  viewCount: z.number().int().min(0),
  expiresAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
})
export type ShareLink = z.infer<typeof ShareLinkSchema>

export const EmotionDataPointSchema = z.object({
  date: z.string(),
  emotion: EmotionTypeSchema,
  score: z.number().min(0).max(1),
  memoryId: z.string().uuid(),
})
export type EmotionDataPoint = z.infer<typeof EmotionDataPointSchema>

export const LifeChapterSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  name: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  dominantEmotion: EmotionTypeSchema,
  representativeMemoryId: z.string().uuid().nullable(),
  memoryCount: z.number().int().min(0),
})
export type LifeChapter = z.infer<typeof LifeChapterSchema>

export const EmotionalTimelineSchema = z.object({
  userId: z.string().uuid(),
  lifeChapters: z.array(LifeChapterSchema),
  emotionTrend: z.array(EmotionDataPointSchema),
  lastComputedAt: z.string().datetime(),
})
export type EmotionalTimeline = z.infer<typeof EmotionalTimelineSchema>

export const FutureMemorySchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string().min(1).max(255),
  content: z.string().min(1),
  targetDate: z.string(),
  isUnlocked: z.boolean(),
  unlockedAt: z.string().datetime().nullable(),
  generatedScenarioUrl: z.string().url().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})
export type FutureMemory = z.infer<typeof FutureMemorySchema>

// ============================================================
// API RESPONSE WRAPPERS
// ============================================================

export function apiSuccess<T>(data: T) {
  return { success: true as const, data }
}

export function apiError(code: string, message: string, status = 400) {
  return { success: false as const, error: { code, message }, status }
}

export type ApiSuccess<T> = ReturnType<typeof apiSuccess<T>>
export type ApiError = ReturnType<typeof apiError>
