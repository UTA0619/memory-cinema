/* eslint-disable */
/**
 * Issue #137 – PostHog Analytics
 * PostHog client initialization and event tracking for Memory Cinema web app.
 *
 * Requires environment variables:
 *   NEXT_PUBLIC_POSTHOG_KEY  – PostHog project API key
 *   NEXT_PUBLIC_POSTHOG_HOST – PostHog host (default: https://app.posthog.com)
 */

import posthog from 'posthog-js'

let initialized = false

/**
 * Initialize PostHog. Call once from the root layout client component.
 * Safe to call multiple times — subsequent calls are no-ops.
 */
export function initPostHog(): void {
  if (initialized || typeof window === 'undefined' || !process.env.NEXT_PUBLIC_POSTHOG_KEY) {
    return
  }

  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://app.posthog.com',
    capture_pageview: false, // We capture page views manually on route change
    capture_pageleave: true,
    persistence: 'localStorage+cookie',
    autocapture: false, // Use explicit event tracking only
    session_recording: {
      maskAllInputs: true,
      maskAllText: false,
    },
    loaded: (ph) => {
      if (process.env.NODE_ENV === 'development') {
        ph.opt_out_capturing()
      }
    },
  })

  initialized = true
}

/**
 * Capture a custom event.
 *
 * @param event - Event name (use constants from events.ts)
 * @param properties - Optional key/value properties
 */
export function capture(event: string, properties?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return
  posthog.capture(event, properties)
}

/**
 * Capture a page view for the current URL.
 * Call on every route change.
 */
export function capturePageView(url?: string): void {
  if (typeof window === 'undefined') return
  posthog.capture('$pageview', {
    $current_url: url ?? window.location.href,
  })
}

/**
 * Identify a logged-in user with their PostHog profile.
 */
export function identifyUser(
  userId: string,
  traits?: {
    email?: string
    name?: string
    plan?: string
    created_at?: string
  },
): void {
  if (typeof window === 'undefined') return
  posthog.identify(userId, traits)
}

/**
 * Reset the PostHog identity (call on logout).
 */
export function resetIdentity(): void {
  if (typeof window === 'undefined') return
  posthog.reset()
}

/**
 * Get the PostHog client instance for advanced usage.
 */
export function getPostHog(): typeof posthog {
  return posthog
}
