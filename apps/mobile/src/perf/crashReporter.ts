/* eslint-disable */
/**
 * crashReporter — Sentry initialization wrapper for MemoryCinema mobile.
 * Session replay is disabled for privacy; beforeSend filters out
 * non-actionable errors and attaches structured context.
 */

import * as Sentry from '@sentry/react-native'

// ── Error patterns to suppress ────────────────────────────────────────────────

const SUPPRESSED_MESSAGES = [
  // Expo splash screen race condition — not actionable
  'SplashScreen.hideAsync',
  // Network errors when offline — expected behaviour
  'Network request failed',
  'Failed to fetch',
  // React DevTools internal — dev only noise
  '__reactFiber',
  // RevenueCat user-cancelled — not an error
  'Purchase was cancelled',
]

// ── Init ──────────────────────────────────────────────────────────────────────

export interface CrashReporterOptions {
  /** Sentry DSN from EXPO_PUBLIC_SENTRY_DSN env var */
  dsn: string
  /** 'development' | 'staging' | 'production' */
  environment: string
  /** App version string, e.g. "1.0.0" */
  release?: string
  /** Sample rate for performance traces (0–1). Defaults to 0.1 in prod. */
  tracesSampleRate?: number
}

/**
 * Initializes Sentry for React Native with opinionated MemoryCinema defaults.
 * Call once at app startup, before rendering any components.
 */
export function initCrashReporter(opts: CrashReporterOptions): void {
  const isProd = opts.environment === 'production'

  Sentry.init({
    dsn: opts.dsn,
    environment: opts.environment,
    release: opts.release,

    // Performance
    tracesSampleRate: opts.tracesSampleRate ?? (isProd ? 0.1 : 1.0),

    // Session replay disabled — avoids capturing sensitive memory content
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,

    // Enable React Native specific integrations
    integrations: [Sentry.mobileReplayIntegration({ maskAllImages: true, maskAllText: true })],

    // Filter non-actionable events before they leave the device
    beforeSend(event, hint) {
      const message =
        event.exception?.values?.[0]?.value ??
        (hint?.originalException instanceof Error
          ? hint.originalException.message
          : String(hint?.originalException ?? ''))

      if (SUPPRESSED_MESSAGES.some((pattern) => message.includes(pattern))) {
        return null // drop event
      }

      // Strip PII from breadcrumbs
      if (event.breadcrumbs?.values) {
        event.breadcrumbs.values = event.breadcrumbs.values.map((b) => {
          if (b.data?.url && typeof b.data.url === 'string') {
            // Remove query strings that may contain auth tokens
            b.data.url = b.data.url.split('?')[0]
          }
          return b
        })
      }

      return event
    },

    // Attach device context automatically
    attachStacktrace: true,
    sendDefaultPii: false,
    maxBreadcrumbs: 50,
  })

  console.log(
    JSON.stringify({
      level: 'info',
      msg: 'sentry_initialized',
      environment: opts.environment,
      release: opts.release ?? 'unknown',
    }),
  )
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Sets the authenticated user for crash attribution.
 * Call after the user signs in; clear on sign-out.
 */
export function setSentryUser(userId: string | null, email?: string): void {
  if (userId) {
    Sentry.setUser({ id: userId, email })
  } else {
    Sentry.setUser(null)
  }
}

/**
 * Adds a structured breadcrumb for a custom event.
 */
export function addSentryBreadcrumb(
  category: string,
  message: string,
  data?: Record<string, unknown>,
): void {
  Sentry.addBreadcrumb({ category, message, data, level: 'info' })
}

/**
 * Wraps an async function with Sentry transaction tracing.
 */
export async function withSentrySpan<T>(name: string, fn: () => Promise<T>): Promise<T> {
  return Sentry.startSpan({ name, op: 'function' }, fn)
}
