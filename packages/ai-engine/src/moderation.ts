/* eslint-disable */
/**
 * OpenAI Moderation API wrapper for MemoryCinema content moderation.
 *
 * Screens text and image inputs before they are processed by the AI pipeline
 * to prevent harmful or policy-violating content from being stored or rendered.
 *
 * Docs: https://platform.openai.com/docs/guides/moderation
 */

import OpenAI from 'openai'

// Lazily initialised to avoid requiring the key at module load time
let _openai: OpenAI | null = null

function getClient(): OpenAI {
  if (!_openai) {
    _openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  }
  return _openai
}

export interface ModerationResult {
  /** Whether the input was flagged as violating OpenAI usage policy */
  flagged: boolean
  /** Individual category flags */
  categories: {
    hate: boolean
    'hate/threatening': boolean
    harassment: boolean
    'harassment/threatening': boolean
    'self-harm': boolean
    'self-harm/intent': boolean
    'self-harm/instructions': boolean
    sexual: boolean
    'sexual/minors': boolean
    violence: boolean
    'violence/graphic': boolean
  }
  /** Raw category scores (0–1) */
  categoryScores: Record<string, number>
}

/**
 * Moderate a text string using the OpenAI Moderation endpoint.
 *
 * @param text - Text content to moderate (e.g. memory caption, narration script)
 * @returns ModerationResult
 */
export async function moderateText(text: string): Promise<ModerationResult> {
  const client = getClient()
  const response = await client.moderations.create({
    model: 'omni-moderation-latest',
    input: text,
  })

  const result = response.results[0]
  return {
    flagged: result.flagged,
    categories: result.categories as ModerationResult['categories'],
    categoryScores: result.category_scores as Record<string, number>,
  }
}

/**
 * Moderate an image URL using the OpenAI Moderation endpoint.
 *
 * @param imageUrl - Publicly accessible URL of the image to moderate
 * @returns ModerationResult
 */
export async function moderateImageUrl(imageUrl: string): Promise<ModerationResult> {
  const client = getClient()
  const response = await client.moderations.create({
    model: 'omni-moderation-latest',
    input: [{ type: 'image_url', image_url: { url: imageUrl } }],
  })

  const result = response.results[0]
  return {
    flagged: result.flagged,
    categories: result.categories as ModerationResult['categories'],
    categoryScores: result.category_scores as Record<string, number>,
  }
}

/**
 * Convenience wrapper that throws an error if the content is flagged.
 * Use this in ingestion pipelines to gate content before AI processing.
 *
 * @throws {ContentModerationError} if the content is flagged
 */
export async function assertTextSafe(text: string): Promise<void> {
  const result = await moderateText(text)
  if (result.flagged) {
    const flaggedCategories = Object.entries(result.categories)
      .filter(([, flagged]) => flagged)
      .map(([cat]) => cat)
    throw new ContentModerationError(
      `Content was flagged by moderation: ${flaggedCategories.join(', ')}`,
      result,
    )
  }
}

/**
 * Convenience wrapper that throws if an image URL is flagged.
 */
export async function assertImageSafe(imageUrl: string): Promise<void> {
  const result = await moderateImageUrl(imageUrl)
  if (result.flagged) {
    const flaggedCategories = Object.entries(result.categories)
      .filter(([, flagged]) => flagged)
      .map(([cat]) => cat)
    throw new ContentModerationError(
      `Image was flagged by moderation: ${flaggedCategories.join(', ')}`,
      result,
    )
  }
}

export class ContentModerationError extends Error {
  constructor(
    message: string,
    public readonly moderationResult: ModerationResult,
  ) {
    super(message)
    this.name = 'ContentModerationError'
  }
}
