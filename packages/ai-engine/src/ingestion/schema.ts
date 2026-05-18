import { z } from 'zod'

// ------------------------------------------------------------------
// Input source types — what raw data a user can submit for a memory
// ------------------------------------------------------------------

export const TextInputSchema = z.object({
  type: z.literal('text'),
  content: z.string().min(10).max(10_000),
})

export const ImageInputSchema = z.object({
  type: z.literal('image'),
  /** R2 object key after the client has uploaded via presigned URL */
  storageKey: z.string(),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'image/heic']),
  /** Optional caption from the user */
  caption: z.string().max(500).optional(),
})

export const AudioInputSchema = z.object({
  type: z.literal('audio'),
  storageKey: z.string(),
  mimeType: z.enum(['audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/webm']),
  durationSeconds: z.number().positive(),
})

export const VideoInputSchema = z.object({
  type: z.literal('video'),
  storageKey: z.string(),
  mimeType: z.enum(['video/mp4', 'video/quicktime', 'video/webm']),
  durationSeconds: z.number().positive().max(600),
})

export const LocationInputSchema = z.object({
  type: z.literal('location'),
  name: z.string().max(200),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  country: z.string().max(100).optional(),
  city: z.string().max(100).optional(),
})

export const MemoryInputSchema = z.discriminatedUnion('type', [
  TextInputSchema,
  ImageInputSchema,
  AudioInputSchema,
  VideoInputSchema,
  LocationInputSchema,
])

export type MemoryInput = z.infer<typeof MemoryInputSchema>
export type TextInput = z.infer<typeof TextInputSchema>
export type ImageInput = z.infer<typeof ImageInputSchema>
export type AudioInput = z.infer<typeof AudioInputSchema>
export type VideoInput = z.infer<typeof VideoInputSchema>
export type LocationInput = z.infer<typeof LocationInputSchema>

// ------------------------------------------------------------------
// Memory ingestion request — what the client POSTs to /api/memories
// ------------------------------------------------------------------

export const CreateMemoryRequestSchema = z.object({
  /** User-provided title (optional — will be AI-generated if absent) */
  title: z.string().min(1).max(200).optional(),
  /** ISO 8601 datetime — when the memory occurred */
  occurredAt: z.string().datetime().optional(),
  /** One or more input modalities */
  inputs: z.array(MemoryInputSchema).min(1).max(20),
  /** User-supplied tags */
  tags: z.array(z.string().max(50)).max(20).default([]),
  privacy: z.enum(['private', 'friends', 'public']).default('private'),
})

export type CreateMemoryRequest = z.infer<typeof CreateMemoryRequestSchema>

// ------------------------------------------------------------------
// Ingestion result — returned from the API after persisting the memory
// ------------------------------------------------------------------

export const IngestionResultSchema = z.object({
  memoryId: z.string().uuid(),
  /** True if any AI enrichment happened synchronously */
  enriched: z.boolean(),
  /** Emotions detected during sync enrichment (may be empty) */
  emotions: z.array(z.string()).default([]),
  /** Estimated scenes — provided if scene decomposition ran synchronously */
  sceneCount: z.number().int().nonnegative().optional(),
  /** Background processing jobs queued */
  pendingJobs: z.array(z.string()).default([]),
})

export type IngestionResult = z.infer<typeof IngestionResultSchema>
