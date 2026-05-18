/**
 * Render cost estimation — calculates the expected AI API cost for a render
 * before the user commits to launching a full render job.
 *
 * Costs are in USD and based on current provider pricing (May 2026).
 * All rates are intentionally conservative (rounded up) to avoid surprises.
 * Update PRICING_RATES when provider rates change.
 */

// ------------------------------------------------------------------
// Pricing rates (USD)
// ------------------------------------------------------------------

const PRICING_RATES = {
  // OpenAI GPT-4o — per 1M tokens
  openai: {
    inputPerMToken: 2.5,
    outputPerMToken: 10.0,
  },
  // Replicate SDXL — per image
  replicate: {
    sdxlPerImage: 0.0023,
  },
  // ElevenLabs — per 1k characters
  elevenlabs: {
    per1kChars: 0.18,
  },
  // Vercel Fluid Compute — per GB-second (approximate; billed at Active CPU rate)
  compute: {
    perGbSecond: 0.000016,
  },
  // Cloudflare R2 — per GB stored + per GB egress
  r2: {
    perGbStored: 0.015,
    perGbEgress: 0.0, // R2 egress to internet is free
  },
} as const

// ------------------------------------------------------------------
// Per-format constants
// ------------------------------------------------------------------

const FORMAT_CONSTANTS = {
  trailer: {
    // ~500 input tokens for memory context + 200 output for script
    openaiInputTokens: 500,
    openaiOutputTokens: 200,
    // Average 200 chars per narration line × 5 lines
    elevenLabsCharsPerScene: 200,
    // 1 image per scene
    imagesPerScene: 1,
    // ~2 minutes render on 2-vCPU 4GB instance
    computeSeconds: 120,
    computeGb: 4,
    // ~50MB output file
    outputFileMb: 50,
  },
  documentary: {
    // Longer prompt + chapter breakdown
    openaiInputTokens: 800,
    openaiOutputTokens: 400,
    // Longer narration per scene for documentary
    elevenLabsCharsPerScene: 350,
    // 1 image per scene + title cards
    imagesPerScene: 1,
    // ~8 minutes render
    computeSeconds: 480,
    computeGb: 4,
    // ~200MB output file
    outputFileMb: 200,
  },
} as const

// ------------------------------------------------------------------
// Types
// ------------------------------------------------------------------

export interface CostBreakdown {
  openaiUsd: number
  replicateUsd: number
  elevenLabsUsd: number
  computeUsd: number
  storageUsd: number
  totalUsd: number
  formattedTotal: string
}

export interface CostEstimateOptions {
  format: 'trailer' | 'documentary'
  /** Number of scenes (images to generate) */
  sceneCount: number
  /** Whether the render will include narration audio */
  includeNarration?: boolean
  /** Whether the render will include background music */
  includeMusic?: boolean
}

// ------------------------------------------------------------------
// Public API
// ------------------------------------------------------------------

/**
 * Estimates the total AI API cost for a render job.
 *
 * Returns a per-provider breakdown and a formatted total string
 * suitable for display in the render confirmation UI.
 */
export function estimateRenderCost(options: CostEstimateOptions): CostBreakdown {
  const { format, sceneCount, includeNarration = true } = options
  const constants = FORMAT_CONSTANTS[format]

  // OpenAI: narration script generation
  const openaiInputCost =
    (constants.openaiInputTokens / 1_000_000) * PRICING_RATES.openai.inputPerMToken
  const openaiOutputCost =
    (constants.openaiOutputTokens / 1_000_000) * PRICING_RATES.openai.outputPerMToken
  const openaiUsd = openaiInputCost + openaiOutputCost

  // Replicate: image generation per scene
  const replicateUsd = sceneCount * constants.imagesPerScene * PRICING_RATES.replicate.sdxlPerImage

  // ElevenLabs: narration synthesis
  const elevenLabsUsd = includeNarration
    ? ((sceneCount * constants.elevenLabsCharsPerScene) / 1000) *
      PRICING_RATES.elevenlabs.per1kChars
    : 0

  // Compute: Vercel Fluid Compute
  const computeUsd =
    constants.computeSeconds * constants.computeGb * PRICING_RATES.compute.perGbSecond

  // Storage: R2 (30-day retention approximation)
  const outputGb = constants.outputFileMb / 1024
  const storageUsd = outputGb * PRICING_RATES.r2.perGbStored

  const totalUsd = openaiUsd + replicateUsd + elevenLabsUsd + computeUsd + storageUsd

  return {
    openaiUsd: round4(openaiUsd),
    replicateUsd: round4(replicateUsd),
    elevenLabsUsd: round4(elevenLabsUsd),
    computeUsd: round4(computeUsd),
    storageUsd: round4(storageUsd),
    totalUsd: round4(totalUsd),
    formattedTotal: formatUsd(totalUsd),
  }
}

/**
 * Returns a human-readable pricing tier label for a cost.
 * Used to show "Free tier" vs "Paid" indicators in the UI.
 */
export function costTierLabel(totalUsd: number): 'free' | 'low' | 'medium' | 'high' {
  if (totalUsd < 0.01) return 'free'
  if (totalUsd < 0.05) return 'low'
  if (totalUsd < 0.2) return 'medium'
  return 'high'
}

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------

function round4(n: number): number {
  return Math.round(n * 10000) / 10000
}

function formatUsd(n: number): string {
  if (n < 0.01) return '<$0.01'
  return `$${n.toFixed(2)}`
}
