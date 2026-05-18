/* eslint-disable */
/**
 * Issue #143 – Churn Prediction
 * Basic churn risk scoring model for Memory Cinema users.
 *
 * Scores users 0–100 based on recency, frequency, and engagement signals.
 * Higher score = higher churn risk.
 */

export interface UserEngagementSignals {
  /** Days since last app open */
  daysSinceLastOpen: number
  /** Days since last render completed */
  daysSinceLastRender: number
  /** Total renders in the last 30 days */
  rendersLast30Days: number
  /** Total shares in the last 30 days */
  sharesLast30Days: number
  /** Whether user has set up at least one future memory capsule */
  hasFutureMemory: boolean
  /** Whether user has connected social accounts */
  hasSocialConnected: boolean
  /** Current subscription plan */
  plan: 'free' | 'pro' | 'family' | 'lifetime'
  /** Days since account created */
  accountAgeDays: number
  /** Number of notification dismissals in last 7 days */
  notificationDismissalsLast7Days: number
}

export type ChurnRiskLevel = 'low' | 'medium' | 'high' | 'critical'

export interface ChurnRiskResult {
  score: number
  level: ChurnRiskLevel
  factors: string[]
  recommendedActions: string[]
}

/**
 * Calculate a churn risk score (0–100) for a user based on engagement signals.
 *
 * Scoring model:
 * - Recency (days since last open/render) — up to 40 points
 * - Frequency (renders/shares in last 30 days) — up to 30 points
 * - Engagement depth (capsules, social, plan) — up to 20 points
 * - Friction signals (notification dismissals) — up to 10 points
 */
export function calculateChurnRisk(signals: UserEngagementSignals): ChurnRiskResult {
  let score = 0
  const factors: string[] = []
  const recommendedActions: string[] = []

  // --- Recency signals (max 40 pts) ---
  if (signals.daysSinceLastOpen > 30) {
    score += 25
    factors.push('No app opens in 30+ days')
    recommendedActions.push('Send re-engagement push notification')
  } else if (signals.daysSinceLastOpen > 14) {
    score += 15
    factors.push('No app opens in 14+ days')
    recommendedActions.push('Send "Your memories miss you" email')
  } else if (signals.daysSinceLastOpen > 7) {
    score += 8
    factors.push('No app opens in 7+ days')
  }

  if (signals.daysSinceLastRender > 30) {
    score += 15
    factors.push('No renders in 30+ days')
    recommendedActions.push('Prompt with a themed memory suggestion')
  } else if (signals.daysSinceLastRender > 14) {
    score += 8
    factors.push('No renders in 14+ days')
  }

  // --- Frequency signals (max 30 pts) ---
  if (signals.rendersLast30Days === 0) {
    score += 20
    factors.push('Zero renders in the last 30 days')
    recommendedActions.push('Show "Create your first film" modal on next open')
  } else if (signals.rendersLast30Days < 2) {
    score += 10
    factors.push('Very low render frequency (<2/month)')
  }

  if (signals.sharesLast30Days === 0 && signals.rendersLast30Days > 0) {
    score += 10
    factors.push('Has renders but has not shared')
    recommendedActions.push('Prompt to share their latest memory film')
  }

  // --- Engagement depth (max 20 pts) ---
  if (!signals.hasFutureMemory) {
    score += 7
    factors.push('No future memory capsules set up')
    recommendedActions.push('Introduce future memory capsule feature')
  }

  if (!signals.hasSocialConnected) {
    score += 5
    factors.push('No social accounts connected')
  }

  if (signals.plan === 'free' && signals.accountAgeDays > 14) {
    score += 8
    factors.push('Still on free plan after 14+ days')
    recommendedActions.push('Show contextual upgrade prompt')
  }

  // --- Friction signals (max 10 pts) ---
  if (signals.notificationDismissalsLast7Days >= 3) {
    score += 10
    factors.push('Dismissed 3+ notifications this week')
    recommendedActions.push('Reduce notification frequency for this user')
  } else if (signals.notificationDismissalsLast7Days >= 1) {
    score += 4
    factors.push('Dismissed notifications recently')
  }

  // Clamp to 0–100
  score = Math.min(100, Math.max(0, score))

  const level = scoreToLevel(score)

  return { score, level, factors, recommendedActions }
}

function scoreToLevel(score: number): ChurnRiskLevel {
  if (score >= 70) return 'critical'
  if (score >= 45) return 'high'
  if (score >= 20) return 'medium'
  return 'low'
}

/**
 * Batch-score an array of users and return results sorted by descending risk score.
 */
export function batchChurnRisk(
  users: Array<{ userId: string; signals: UserEngagementSignals }>,
): Array<{ userId: string; result: ChurnRiskResult }> {
  return users
    .map(({ userId, signals }) => ({ userId, result: calculateChurnRisk(signals) }))
    .sort((a, b) => b.result.score - a.result.score)
}
