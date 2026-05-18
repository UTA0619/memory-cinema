/**
 * Issue #124 – TikTok Pixel
 * TikTok Pixel event helpers for tracking conversions and user actions.
 *
 * Requires the TikTok Pixel base snippet to be loaded via next/script in _document or layout.
 * Set NEXT_PUBLIC_TIKTOK_PIXEL_ID in environment variables.
 */

declare global {
  interface Window {
    ttq?: TikTokPixelQueue
  }
}

interface TikTokPixelQueue {
  track: (event: string, params?: Record<string, unknown>) => void
  identify: (params: { email?: string; phone_number?: string; external_id?: string }) => void
  page: () => void
  load: (pixelId: string) => void
}

// ---------------------------------------------------------------------------
// Initialization
// ---------------------------------------------------------------------------

/**
 * Initialize the TikTok Pixel with the configured Pixel ID.
 * Safe to call multiple times — subsequent calls are no-ops.
 */
export function initTikTokPixel(): void {
  const pixelId = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID
  if (!pixelId || typeof window === 'undefined' || !window.ttq) return
  window.ttq.load(pixelId)
  window.ttq.page()
}

// ---------------------------------------------------------------------------
// Standard TikTok events
// ---------------------------------------------------------------------------

/** Track a page view. Call on route change. */
export function trackPageView(): void {
  ttq()?.page()
}

/** Track when a user views content (e.g., opens a memory render). */
export function trackViewContent(params: {
  content_id: string
  content_name?: string
  content_type?: string
  value?: number
  currency?: string
}): void {
  ttq()?.track('ViewContent', params)
}

/** Track user registration / sign-up completion. */
export function trackCompleteRegistration(params?: { method?: string }): void {
  ttq()?.track('CompleteRegistration', params)
}

/** Track initiation of the checkout / subscription flow. */
export function trackInitiateCheckout(params: {
  value: number
  currency: string
  content_id?: string
  content_type?: string
}): void {
  ttq()?.track('InitiateCheckout', params)
}

/** Track a completed purchase / subscription start. */
export function trackPurchase(params: {
  value: number
  currency: string
  order_id?: string
  content_id?: string
}): void {
  ttq()?.track('Purchase', params)
}

/** Track when a user adds content to a collection or wishlist. */
export function trackAddToWishlist(params: {
  content_id: string
  content_name?: string
  value?: number
}): void {
  ttq()?.track('AddToWishlist', params)
}

// ---------------------------------------------------------------------------
// Custom Memory Cinema events
// ---------------------------------------------------------------------------

/** Track render started. */
export function trackRenderStarted(params: { render_style: string; media_count: number }): void {
  ttq()?.track('RenderStarted', params)
}

/** Track render completed and film available. */
export function trackRenderCompleted(params: {
  render_style: string
  duration_seconds: number
}): void {
  ttq()?.track('RenderCompleted', params)
}

/** Track when a memory film is shared to TikTok. */
export function trackSharedToTikTok(params: {
  render_id: string
  format: 'vertical' | 'duet' | 'widescreen'
}): void {
  ttq()?.track('SharedToTikTok', params)
}

/** Track challenge participation. */
export function trackChallengeJoined(params: {
  challenge_id: string
  challenge_theme: string
}): void {
  ttq()?.track('ChallengeJoined', params)
}

// ---------------------------------------------------------------------------
// Identity
// ---------------------------------------------------------------------------

/**
 * Associate the pixel with a known user for advanced matching.
 * Only call after user gives consent and you have a hashed identifier.
 */
export function identifyUser(params: {
  email?: string
  phone_number?: string
  external_id?: string
}): void {
  ttq()?.identify(params)
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function ttq(): TikTokPixelQueue | undefined {
  if (typeof window === 'undefined') return undefined
  return window.ttq
}
