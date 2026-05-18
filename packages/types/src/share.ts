/* eslint-disable */
/**
 * Share page types — used by /share/[token] API routes
 * and the viral CTA "related memories" endpoint.
 */

import { z } from 'zod'

// ── SharePageData ─────────────────────────────────────────────────────────────

export const SharePageDataSchema = z.object({
  shareToken: z.string(),
  renderJobId: z.string().uuid(),
  memoryTitle: z.string(),
  videoUrl: z.string().url(),
  thumbnailUrl: z.string().url().nullable(),
  eventTags: z.array(z.string()).default([]),
  creatorName: z.string().nullable(),
  viewCount: z.number().int().nonnegative().default(0),
  createdAt: z.string().datetime(),
  expiresAt: z.string().datetime().nullable(),
})

export type SharePageData = z.infer<typeof SharePageDataSchema>

// ── RelatedMemoryPrompt ───────────────────────────────────────────────────────

/**
 * A suggested memory creation prompt shown to anonymous share-page viewers
 * as a viral CTA — "Create your own [event type] memory".
 */
export const RelatedMemoryPromptSchema = z.object({
  /** Prompt ID for deduplication */
  id: z.string(),
  /** Short CTA label, e.g. "Capture your own Birthday memory" */
  label: z.string(),
  /** The event/category tag this prompt is based on */
  tag: z.string(),
  /** Emoji icon to display alongside the prompt */
  emoji: z.string().optional(),
  /** Deep-link URL to the memory creation flow with pre-filled tag */
  ctaUrl: z.string().url(),
})

export type RelatedMemoryPrompt = z.infer<typeof RelatedMemoryPromptSchema>

// ── Related memories API response ────────────────────────────────────────────

export const RelatedMemoriesResponseSchema = z.object({
  prompts: z.array(RelatedMemoryPromptSchema).max(3),
  shareToken: z.string(),
})

export type RelatedMemoriesResponse = z.infer<typeof RelatedMemoriesResponseSchema>
