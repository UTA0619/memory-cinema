/* eslint-disable */
/**
 * Onboarding funnel analytics tracking events.
 *
 * Uses PostHog (via the browser client) to track key steps in the onboarding funnel.
 * All events follow the naming convention: `onboarding_<step>_<action>`
 *
 * Usage:
 *   import { trackOnboarding } from '@/lib/analytics/onboarding'
 *   trackOnboarding.welcomeViewed({ step: 1 })
 */

type Properties = Record<string, string | number | boolean | null | undefined>

/**
 * Fire a PostHog event. Fails silently if PostHog is not loaded.
 */
function track(event: string, properties?: Properties): void {
  if (typeof window === 'undefined') return
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const posthog = (window as any).posthog
  if (!posthog?.capture) return
  posthog.capture(event, properties)
}

// ---------------------------------------------------------------------------
// Welcome flow
// ---------------------------------------------------------------------------

/**
 * User viewed a welcome screen slide.
 */
function welcomeViewed(properties: { step: number; totalSteps: number }) {
  track('onboarding_welcome_viewed', properties)
}

/**
 * User advanced to the next welcome slide.
 */
function welcomeNextTapped(properties: { fromStep: number }) {
  track('onboarding_welcome_next_tapped', properties)
}

/**
 * User skipped the welcome intro.
 */
function welcomeSkipped(properties: { atStep: number }) {
  track('onboarding_welcome_skipped', properties)
}

/**
 * User completed the welcome flow (tapped "Get started").
 */
function welcomeCompleted() {
  track('onboarding_welcome_completed')
}

// ---------------------------------------------------------------------------
// First memory creation
// ---------------------------------------------------------------------------

/**
 * User arrived at the first-memory upload screen.
 */
function firstMemoryScreenViewed() {
  track('onboarding_first_memory_screen_viewed')
}

/**
 * User selected a file on the first-memory upload screen.
 */
function firstMemoryFileSelected(properties: { fileType: 'image' | 'video' }) {
  track('onboarding_first_memory_file_selected', properties)
}

/**
 * User tapped "Create my first memory" — upload started.
 */
function firstMemoryUploadStarted() {
  track('onboarding_first_memory_upload_started')
}

/**
 * First memory upload completed successfully.
 */
function firstMemoryUploadCompleted(properties: { durationMs: number }) {
  track('onboarding_first_memory_upload_completed', properties)
}

/**
 * First memory upload failed.
 */
function firstMemoryUploadFailed(properties: { errorMessage: string }) {
  track('onboarding_first_memory_upload_failed', properties)
}

/**
 * User skipped first memory creation.
 */
function firstMemorySkipped() {
  track('onboarding_first_memory_skipped')
}

// ---------------------------------------------------------------------------
// First render
// ---------------------------------------------------------------------------

/**
 * First render job was created.
 */
function firstRenderStarted(properties: { memoryId: string }) {
  track('onboarding_first_render_started', properties)
}

/**
 * First render completed and celebration was shown.
 */
function firstRenderCelebrationShown(properties: { renderDurationMs: number }) {
  track('onboarding_first_render_celebration_shown', properties)
}

/**
 * User shared their first render from the celebration screen.
 */
function firstRenderShared(properties: { method: 'native_share' | 'clipboard' }) {
  track('onboarding_first_render_shared', properties)
}

/**
 * User dismissed the celebration screen.
 */
function firstRenderCelebrationDismissed() {
  track('onboarding_first_render_celebration_dismissed')
}

// ---------------------------------------------------------------------------
// Permissions (mobile)
// ---------------------------------------------------------------------------

/**
 * Permission request shown.
 */
function permissionRequestShown(properties: {
  permissionType: 'camera' | 'microphone' | 'photoLibrary' | 'notifications'
  stepIndex: number
}) {
  track('onboarding_permission_request_shown', properties)
}

/**
 * Permission granted.
 */
function permissionGranted(properties: {
  permissionType: 'camera' | 'microphone' | 'photoLibrary' | 'notifications'
}) {
  track('onboarding_permission_granted', properties)
}

/**
 * Permission denied.
 */
function permissionDenied(properties: {
  permissionType: 'camera' | 'microphone' | 'photoLibrary' | 'notifications'
  permanent: boolean
}) {
  track('onboarding_permission_denied', properties)
}

// ---------------------------------------------------------------------------
// Onboarding completion
// ---------------------------------------------------------------------------

/**
 * The full onboarding funnel was completed.
 */
function onboardingCompleted(properties: {
  totalTimeMs: number
  firstMemoryCreated: boolean
  firstRenderCreated: boolean
}) {
  track('onboarding_completed', properties)
}

// ---------------------------------------------------------------------------
// Named export
// ---------------------------------------------------------------------------

export const trackOnboarding = {
  // Welcome
  welcomeViewed,
  welcomeNextTapped,
  welcomeSkipped,
  welcomeCompleted,
  // First memory
  firstMemoryScreenViewed,
  firstMemoryFileSelected,
  firstMemoryUploadStarted,
  firstMemoryUploadCompleted,
  firstMemoryUploadFailed,
  firstMemorySkipped,
  // First render
  firstRenderStarted,
  firstRenderCelebrationShown,
  firstRenderShared,
  firstRenderCelebrationDismissed,
  // Permissions
  permissionRequestShown,
  permissionGranted,
  permissionDenied,
  // Completion
  onboardingCompleted,
}
