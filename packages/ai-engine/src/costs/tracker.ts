/* eslint-disable */
import { z } from 'zod'

// ------------------------------------------------------------------
// Pricing as of 2024 (update when OpenAI/Replicate adjust rates)
// ------------------------------------------------------------------

/** Cost per 1M tokens in USD */
const OPENAI_PRICING = {
  'gpt-4o': { input: 2.5, output: 10.0 },
  'gpt-4o-mini': { input: 0.15, output: 0.6 },
  'text-embedding-3-small': { input: 0.02, output: 0 },
} as const

/** Cost per image/second in USD */
const REPLICATE_PRICING = {
  sdxl: 0.0039, // per image
  'elevenlabs-tts': 0.0003, // per 1k characters
} as const

export type OpenAIModel = keyof typeof OPENAI_PRICING
export type ReplicateModel = keyof typeof REPLICATE_PRICING

export const AICostEventSchema = z.object({
  userId: z.string().uuid(),
  memoryId: z.string().uuid().optional(),
  renderJobId: z.string().uuid().optional(),
  service: z.enum(['openai', 'replicate', 'elevenlabs']),
  model: z.string(),
  operation: z.string(),
  inputUnits: z.number().nonnegative(),
  outputUnits: z.number().nonnegative(),
  costUsd: z.number().nonnegative(),
  timestamp: z.string().datetime(),
})

export type AICostEvent = z.infer<typeof AICostEventSchema>

/** Per-tier monthly render limits */
export const TIER_LIMITS = {
  free: { rendersPerMonth: 3, maxDurationSeconds: 60 },
  plus: { rendersPerMonth: 20, maxDurationSeconds: 300 },
  pro: { rendersPerMonth: 100, maxDurationSeconds: 600 },
} as const

export type SubscriptionTier = keyof typeof TIER_LIMITS

// ------------------------------------------------------------------
// Cost calculation helpers
// ------------------------------------------------------------------

export function calculateOpenAICost(
  model: OpenAIModel,
  inputTokens: number,
  outputTokens: number,
): number {
  const pricing = OPENAI_PRICING[model]
  return (inputTokens / 1_000_000) * pricing.input + (outputTokens / 1_000_000) * pricing.output
}

export function calculateReplicateCost(model: ReplicateModel, units: number): number {
  return units * REPLICATE_PRICING[model]
}

export function estimateRenderCost(sceneCount: number, durationSeconds: number): number {
  const imageCost = sceneCount * REPLICATE_PRICING['sdxl']
  const narrationChars = durationSeconds * 15 // ~15 chars/sec narration
  const ttsCost = (narrationChars / 1000) * REPLICATE_PRICING['elevenlabs-tts']
  const gptCost =
    calculateOpenAICost('gpt-4o', 2000, 500) + // scene decomposition
    calculateOpenAICost('gpt-4o', 1000, 300) // narration generation
  return imageCost + ttsCost + gptCost
}

// ------------------------------------------------------------------
// Rate limiting check
// ------------------------------------------------------------------

export interface RateLimitCheck {
  allowed: boolean
  reason?: string
  renderCount: number
  limit: number
}

export async function checkRenderRateLimit(
  userId: string,
  tier: SubscriptionTier,
  supabase: {
    from: (table: string) => {
      select: (cols: string) => {
        eq: (
          col: string,
          val: string,
        ) => {
          gte: (col: string, val: string) => Promise<{ count: number | null; error: unknown }>
        }
      }
    }
  },
): Promise<RateLimitCheck> {
  const limit = TIER_LIMITS[tier].rendersPerMonth

  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const { count, error } = (await supabase
    .from('render_jobs')
    .select('id', { count: 'exact', head: true } as unknown as string)
    .eq('user_id', userId)
    .gte('created_at', startOfMonth.toISOString())) as unknown as {
    count: number | null
    error: unknown
  }

  if (error) throw new Error(`Rate limit check failed: ${String(error)}`)

  const renderCount = count ?? 0

  return {
    allowed: renderCount < limit,
    reason:
      renderCount >= limit
        ? `Monthly render limit reached (${limit} renders/month on ${tier} plan)`
        : undefined,
    renderCount,
    limit,
  }
}
