/* eslint-disable */
/**
 * coldStartTracker — measures cold-start time-to-interactive (TTI)
 * and sends it to PostHog for performance monitoring.
 */

import { AppState, type AppStateStatus } from 'react-native'

// Record the JS bundle evaluation start time as early as possible.
// Import this module at the very top of app/_layout.tsx for the most
// accurate measurement.
const APP_START_TS = Date.now()

let _ttiMs: number | null = null
let _posthogClient: PostHogMinimalClient | null = null

// ── PostHog minimal type ──────────────────────────────────────────────────────

export interface PostHogMinimalClient {
  capture: (event: string, properties?: Record<string, unknown>) => void
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Call this once the root layout has mounted and the first meaningful
 * frame is rendered (e.g. from a useEffect with no deps in _layout.tsx).
 *
 * @param posthog  A PostHog client instance (posthog-react-native)
 * @param userId   Optional user ID to attach to the event
 */
export function markTimeToInteractive(posthog: PostHogMinimalClient, userId?: string): void {
  if (_ttiMs !== null) return // only record once per process

  _posthogClient = posthog
  _ttiMs = Date.now() - APP_START_TS

  console.log(
    JSON.stringify({
      level: 'info',
      msg: 'app_tti_measured',
      ttiMs: _ttiMs,
      userId: userId ?? 'anonymous',
    }),
  )

  posthog.capture('app_cold_start', {
    tti_ms: _ttiMs,
    app_start_ts: APP_START_TS,
    user_id: userId ?? null,
  })
}

/**
 * Returns the measured TTI in milliseconds, or null if not yet recorded.
 */
export function getTimeToInteractive(): number | null {
  return _ttiMs
}

/**
 * Records app-to-foreground resume times (warm starts).
 * Call once in your root component to track session resumption latency.
 */
export function trackAppResumeLatency(posthog: PostHogMinimalClient): () => void {
  let backgroundAt: number | null = null

  const handleStateChange = (nextState: AppStateStatus) => {
    if (nextState === 'background') {
      backgroundAt = Date.now()
    } else if (nextState === 'active' && backgroundAt !== null) {
      const resumeMs = Date.now() - backgroundAt
      backgroundAt = null

      console.log(JSON.stringify({ level: 'info', msg: 'app_resume_measured', resumeMs }))
      posthog.capture('app_warm_start', { resume_ms: resumeMs })
    }
  }

  const subscription = AppState.addEventListener('change', handleStateChange)
  return () => subscription.remove()
}
