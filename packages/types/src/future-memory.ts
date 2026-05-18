/**
 * Shared TypeScript domain models for the Future Memory System.
 * These types mirror the database schema and are used across
 * web, mobile, and AI-engine packages.
 */

import { z } from 'zod'

// ------------------------------------------------------------------
// Enums
// ------------------------------------------------------------------

export const FutureMemoryEmotion = z.enum([
  'joy',
  'nostalgia',
  'melancholy',
  'excitement',
  'peace',
  'tension',
  'love',
])
export type FutureMemoryEmotion = z.infer<typeof FutureMemoryEmotion>

export const FutureMemoryCategory = z.enum([
  'goal',
  'dream',
  'intention',
  'milestone',
  'anniversary',
])
export type FutureMemoryCategory = z.infer<typeof FutureMemoryCategory>

export const FutureMemoryStatus = z.enum(['draft', 'active', 'revealed', 'expired', 'cancelled'])
export type FutureMemoryStatus = z.infer<typeof FutureMemoryStatus>

// ------------------------------------------------------------------
// Future memory scene (AI-generated)
// ------------------------------------------------------------------

export const FutureSceneSchema = z.object({
  sceneIndex: z.number().int().min(0),
  imagePrompt: z.string().min(1),
  narration: z.string().optional(),
})
export type FutureScene = z.infer<typeof FutureSceneSchema>

// ------------------------------------------------------------------
// Vision board image
// ------------------------------------------------------------------

export const VisionImageSchema = z.object({
  url: z.string().url(),
  caption: z.string().optional(),
})
export type VisionImage = z.infer<typeof VisionImageSchema>

// ------------------------------------------------------------------
// Future memory
// ------------------------------------------------------------------

export const FutureMemorySchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  intendedEmotion: FutureMemoryEmotion,
  category: FutureMemoryCategory,
  targetDate: z.string().optional(), // ISO date string YYYY-MM-DD
  revealDate: z.string().datetime().optional(),
  status: FutureMemoryStatus,
  scenarioText: z.string().optional(),
  scenarioScenes: z.array(FutureSceneSchema).optional(),
  visionImages: z.array(VisionImageSchema).max(9).optional(),
  renderJobId: z.string().uuid().optional(),
  outputUrl: z.string().url().optional(),
  thumbnailUrl: z.string().url().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  revealedAt: z.string().datetime().optional(),
})
export type FutureMemory = z.infer<typeof FutureMemorySchema>

// ------------------------------------------------------------------
// Create / update payloads
// ------------------------------------------------------------------

export const CreateFutureMemorySchema = FutureMemorySchema.pick({
  title: true,
  description: true,
  intendedEmotion: true,
  category: true,
  targetDate: true,
  revealDate: true,
  visionImages: true,
})
export type CreateFutureMemoryPayload = z.infer<typeof CreateFutureMemorySchema>

export const UpdateFutureMemorySchema = CreateFutureMemorySchema.partial().extend({
  status: FutureMemoryStatus.optional(),
})
export type UpdateFutureMemoryPayload = z.infer<typeof UpdateFutureMemorySchema>

// ------------------------------------------------------------------
// Goal
// ------------------------------------------------------------------

export const FutureMemoryGoalSchema = z.object({
  id: z.string().uuid(),
  futureMemoryId: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  targetValue: z.number().optional(),
  currentValue: z.number().default(0),
  unit: z.string().optional(),
  deadline: z.string().optional(),
  completedAt: z.string().datetime().optional(),
  createdAt: z.string().datetime(),
})
export type FutureMemoryGoal = z.infer<typeof FutureMemoryGoalSchema>

export const CreateGoalSchema = FutureMemoryGoalSchema.pick({
  title: true,
  description: true,
  targetValue: true,
  currentValue: true,
  unit: true,
  deadline: true,
})
export type CreateGoalPayload = z.infer<typeof CreateGoalSchema>
