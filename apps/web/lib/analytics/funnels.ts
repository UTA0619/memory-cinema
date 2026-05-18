/**
 * Issue #139 – Funnel Analysis
 * Sign-up → Render → Share funnel event helpers.
 *
 * Each function captures the relevant PostHog event and attaches
 * standard funnel step properties for cohort analysis.
 */

import { capture } from './posthog'
import {
  EVT_AUTH_SIGN_UP_STARTED,
  EVT_AUTH_SIGN_UP_COMPLETED,
  EVT_RENDER_STYLE_SELECTED,
  EVT_RENDER_STARTED,
  EVT_RENDER_COMPLETED,
  EVT_RENDER_PREVIEWED,
  EVT_SHARE_SHEET_OPENED,
  EVT_SHARED_TO_TIKTOK,
  EVT_SHARED_TO_INSTAGRAM,
  EVT_SHARED_VIA_LINK,
  EVT_PAYWALL_VIEWED,
  EVT_CHECKOUT_STARTED,
  EVT_SUBSCRIPTION_STARTED,
  type RenderEventProps,
  type BillingEventProps,
} from './events'

// ---------------------------------------------------------------------------
// Funnel 1: Sign-up funnel
// Steps: landing → sign_up_started → sign_up_completed
// ---------------------------------------------------------------------------

export function trackSignUpStarted(params?: { method?: string; source?: string }): void {
  capture(EVT_AUTH_SIGN_UP_STARTED, {
    funnel: 'sign_up',
    funnel_step: 1,
    method: params?.method ?? 'email',
    source: params?.source,
  })
}

export function trackSignUpCompleted(params?: { method?: string; plan?: string }): void {
  capture(EVT_AUTH_SIGN_UP_COMPLETED, {
    funnel: 'sign_up',
    funnel_step: 2,
    method: params?.method ?? 'email',
    plan: params?.plan ?? 'free',
  })
}

// ---------------------------------------------------------------------------
// Funnel 2: Render funnel
// Steps: style_selected → render_started → render_completed → previewed
// ---------------------------------------------------------------------------

export function trackRenderStyleSelected(params: { style: string; media_count?: number }): void {
  capture(EVT_RENDER_STYLE_SELECTED, {
    funnel: 'render',
    funnel_step: 1,
    ...params,
  })
}

export function trackRenderStarted(params: RenderEventProps): void {
  capture(EVT_RENDER_STARTED, {
    funnel: 'render',
    funnel_step: 2,
    ...params,
  })
}

export function trackRenderCompleted(params: RenderEventProps): void {
  capture(EVT_RENDER_COMPLETED, {
    funnel: 'render',
    funnel_step: 3,
    ...params,
  })
}

export function trackRenderPreviewed(params: { render_id: string; style: string }): void {
  capture(EVT_RENDER_PREVIEWED, {
    funnel: 'render',
    funnel_step: 4,
    ...params,
  })
}

// ---------------------------------------------------------------------------
// Funnel 3: Share funnel
// Steps: share_sheet_opened → platform_selected → shared
// ---------------------------------------------------------------------------

export function trackShareSheetOpened(params: { render_id: string; style?: string }): void {
  capture(EVT_SHARE_SHEET_OPENED, {
    funnel: 'share',
    funnel_step: 1,
    ...params,
  })
}

export function trackSharedToTikTok(params: { render_id: string; format?: string }): void {
  capture(EVT_SHARED_TO_TIKTOK, {
    funnel: 'share',
    funnel_step: 2,
    platform: 'tiktok',
    ...params,
  })
}

export function trackSharedToInstagram(params: { render_id: string; format?: string }): void {
  capture(EVT_SHARED_TO_INSTAGRAM, {
    funnel: 'share',
    funnel_step: 2,
    platform: 'instagram',
    ...params,
  })
}

export function trackSharedViaLink(params: { render_id: string }): void {
  capture(EVT_SHARED_VIA_LINK, {
    funnel: 'share',
    funnel_step: 2,
    platform: 'link',
    ...params,
  })
}

// ---------------------------------------------------------------------------
// Funnel 4: Subscription funnel
// Steps: paywall_viewed → checkout_started → subscription_started
// ---------------------------------------------------------------------------

export function trackPaywallViewed(params: { trigger: string; plan_shown?: string }): void {
  capture(EVT_PAYWALL_VIEWED, {
    funnel: 'subscription',
    funnel_step: 1,
    ...params,
  })
}

export function trackCheckoutStarted(params: BillingEventProps): void {
  capture(EVT_CHECKOUT_STARTED, {
    funnel: 'subscription',
    funnel_step: 2,
    ...params,
  })
}

export function trackSubscriptionStarted(params: BillingEventProps): void {
  capture(EVT_SUBSCRIPTION_STARTED, {
    funnel: 'subscription',
    funnel_step: 3,
    ...params,
  })
}
