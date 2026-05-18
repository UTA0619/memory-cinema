/* eslint-disable */
/**
 * Issue #141 – A/B Testing
 * PostHog feature flag helpers for server-side and client-side A/B testing.
 */

import { getPostHog } from './posthog'

// ---------------------------------------------------------------------------
// Feature flag keys — keep in sync with PostHog dashboard
// ---------------------------------------------------------------------------

export const FLAG_ONBOARDING_V2 = 'onboarding-v2'
export const FLAG_PAYWALL_ANNUAL_FIRST = 'paywall-annual-first'
export const FLAG_RENDER_STYLE_GRID = 'render-style-grid'
export const FLAG_TIKTOK_SHARE_PROMPT = 'tiktok-share-prompt'
export const FLAG_NPS_AT_30_DAYS = 'nps-at-30-days'
export const FLAG_EMOTIONAL_SCORE_CARD = 'emotional-score-card'
export const FLAG_CHALLENGE_BANNER = 'challenge-banner'
export const FLAG_CREATOR_PROGRAM_CTA = 'creator-program-cta'

// ---------------------------------------------------------------------------
// Client-side helpers
// ---------------------------------------------------------------------------

/**
 * Check whether a boolean feature flag is enabled for the current user.
 * Returns false if PostHog is not initialized or flag is unknown.
 */
export function isFeatureEnabled(flagKey: string): boolean {
  if (typeof window === 'undefined') return false
  const ph = getPostHog()
  return ph.isFeatureEnabled(flagKey) === true
}

/**
 * Get the payload/variant value of a multivariate feature flag.
 * Returns null if the flag is disabled or unknown.
 */
export function getFeatureFlagPayload(flagKey: string): unknown {
  if (typeof window === 'undefined') return null
  const ph = getPostHog()
  return ph.getFeatureFlagPayload(flagKey) ?? null
}

/**
 * Get the variant string for a multivariate flag (e.g. 'control', 'test', 'variant-b').
 * Returns null if not set.
 */
export function getFeatureFlagVariant(flagKey: string): string | boolean | undefined {
  if (typeof window === 'undefined') return undefined
  const ph = getPostHog()
  return ph.getFeatureFlag(flagKey)
}

/**
 * Reload all feature flags from PostHog (e.g. after user identifies).
 */
export function reloadFeatureFlags(): void {
  if (typeof window === 'undefined') return
  getPostHog().reloadFeatureFlags()
}

// ---------------------------------------------------------------------------
// Convenience boolean accessors
// ---------------------------------------------------------------------------

export const isOnboardingV2 = () => isFeatureEnabled(FLAG_ONBOARDING_V2)
export const isPaywallAnnualFirst = () => isFeatureEnabled(FLAG_PAYWALL_ANNUAL_FIRST)
export const isRenderStyleGrid = () => isFeatureEnabled(FLAG_RENDER_STYLE_GRID)
export const isTikTokSharePromptEnabled = () => isFeatureEnabled(FLAG_TIKTOK_SHARE_PROMPT)
export const isNpsAt30DaysEnabled = () => isFeatureEnabled(FLAG_NPS_AT_30_DAYS)
export const isEmotionalScoreCardEnabled = () => isFeatureEnabled(FLAG_EMOTIONAL_SCORE_CARD)
export const isChallengeBannerEnabled = () => isFeatureEnabled(FLAG_CHALLENGE_BANNER)
export const isCreatorProgramCtaEnabled = () => isFeatureEnabled(FLAG_CREATOR_PROGRAM_CTA)
