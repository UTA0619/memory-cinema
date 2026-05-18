/**
 * Issue #138 – Event Taxonomy
 * Typed event constants for all Memory Cinema analytics events.
 * Use these with capture() from posthog.ts to ensure consistency.
 */

// ---------------------------------------------------------------------------
// Authentication
// ---------------------------------------------------------------------------
export const EVT_AUTH_SIGN_UP_STARTED = 'auth_sign_up_started'
export const EVT_AUTH_SIGN_UP_COMPLETED = 'auth_sign_up_completed'
export const EVT_AUTH_SIGN_IN = 'auth_sign_in'
export const EVT_AUTH_SIGN_OUT = 'auth_sign_out'
export const EVT_AUTH_PASSWORD_RESET_REQUESTED = 'auth_password_reset_requested'
export const EVT_AUTH_SOCIAL_SIGN_IN_CLICKED = 'auth_social_sign_in_clicked'

// ---------------------------------------------------------------------------
// Onboarding
// ---------------------------------------------------------------------------
export const EVT_ONBOARDING_STARTED = 'onboarding_started'
export const EVT_ONBOARDING_STEP_COMPLETED = 'onboarding_step_completed'
export const EVT_ONBOARDING_COMPLETED = 'onboarding_completed'
export const EVT_ONBOARDING_SKIPPED = 'onboarding_skipped'

// ---------------------------------------------------------------------------
// Memory creation
// ---------------------------------------------------------------------------
export const EVT_MEMORY_CREATED = 'memory_created'
export const EVT_MEMORY_DELETED = 'memory_deleted'
export const EVT_MEMORY_EDITED = 'memory_edited'
export const EVT_MEDIA_UPLOADED = 'media_uploaded'
export const EVT_MEDIA_UPLOAD_FAILED = 'media_upload_failed'
export const EVT_VOICE_NOTE_RECORDED = 'voice_note_recorded'

// ---------------------------------------------------------------------------
// Render flow
// ---------------------------------------------------------------------------
export const EVT_RENDER_STYLE_SELECTED = 'render_style_selected'
export const EVT_RENDER_STARTED = 'render_started'
export const EVT_RENDER_PROGRESS_UPDATE = 'render_progress_update'
export const EVT_RENDER_COMPLETED = 'render_completed'
export const EVT_RENDER_FAILED = 'render_failed'
export const EVT_RENDER_CANCELLED = 'render_cancelled'
export const EVT_RENDER_PREVIEWED = 'render_previewed'
export const EVT_RENDER_DOWNLOADED = 'render_downloaded'

// ---------------------------------------------------------------------------
// Sharing
// ---------------------------------------------------------------------------
export const EVT_SHARE_SHEET_OPENED = 'share_sheet_opened'
export const EVT_SHARED_TO_TIKTOK = 'shared_to_tiktok'
export const EVT_SHARED_TO_INSTAGRAM = 'shared_to_instagram'
export const EVT_SHARED_TO_TWITTER = 'shared_to_twitter'
export const EVT_SHARED_VIA_LINK = 'shared_via_link'
export const EVT_SHARE_LINK_COPIED = 'share_link_copied'
export const EVT_SHARE_VIEWED_BY_RECIPIENT = 'share_viewed_by_recipient'

// ---------------------------------------------------------------------------
// Challenges
// ---------------------------------------------------------------------------
export const EVT_CHALLENGE_VIEWED = 'challenge_viewed'
export const EVT_CHALLENGE_JOINED = 'challenge_joined'
export const EVT_CHALLENGE_SUBMITTED = 'challenge_submitted'

// ---------------------------------------------------------------------------
// Collaboration
// ---------------------------------------------------------------------------
export const EVT_COLLAB_INVITE_SENT = 'collab_invite_sent'
export const EVT_COLLAB_INVITE_ACCEPTED = 'collab_invite_accepted'
export const EVT_COLLAB_CONTRIBUTION_ADDED = 'collab_contribution_added'

// ---------------------------------------------------------------------------
// Future memories (capsules)
// ---------------------------------------------------------------------------
export const EVT_CAPSULE_CREATED = 'capsule_created'
export const EVT_CAPSULE_SCHEDULED = 'capsule_scheduled'
export const EVT_CAPSULE_DELIVERED = 'capsule_delivered'
export const EVT_CAPSULE_OPENED = 'capsule_opened'

// ---------------------------------------------------------------------------
// Subscription & billing
// ---------------------------------------------------------------------------
export const EVT_PAYWALL_VIEWED = 'paywall_viewed'
export const EVT_UPGRADE_CLICKED = 'upgrade_clicked'
export const EVT_CHECKOUT_STARTED = 'checkout_started'
export const EVT_SUBSCRIPTION_STARTED = 'subscription_started'
export const EVT_SUBSCRIPTION_CANCELLED = 'subscription_cancelled'
export const EVT_SUBSCRIPTION_RENEWED = 'subscription_renewed'
export const EVT_GIFT_PURCHASED = 'gift_purchased'
export const EVT_GIFT_REDEEMED = 'gift_redeemed'

// ---------------------------------------------------------------------------
// Retention & engagement
// ---------------------------------------------------------------------------
export const EVT_APP_OPENED = 'app_opened'
export const EVT_SESSION_STARTED = 'session_started'
export const EVT_NOTIFICATION_RECEIVED = 'notification_received'
export const EVT_NOTIFICATION_TAPPED = 'notification_tapped'
export const EVT_NPS_SURVEY_SHOWN = 'nps_survey_shown'
export const EVT_NPS_SCORE_SUBMITTED = 'nps_score_submitted'
export const EVT_RATING_PROMPT_SHOWN = 'rating_prompt_shown'
export const EVT_RATING_SUBMITTED = 'rating_submitted'

// ---------------------------------------------------------------------------
// Settings & profile
// ---------------------------------------------------------------------------
export const EVT_PROFILE_UPDATED = 'profile_updated'
export const EVT_NOTIFICATION_SETTINGS_CHANGED = 'notification_settings_changed'
export const EVT_ACCOUNT_DELETED = 'account_deleted'
export const EVT_DATA_EXPORT_REQUESTED = 'data_export_requested'

// ---------------------------------------------------------------------------
// Error & performance
// ---------------------------------------------------------------------------
export const EVT_ERROR_BOUNDARY_TRIGGERED = 'error_boundary_triggered'
export const EVT_SLOW_RENDER_DETECTED = 'slow_render_detected'

// ---------------------------------------------------------------------------
// Event property types (for type-safe capture calls)
// ---------------------------------------------------------------------------

export interface RenderEventProps {
  render_id?: string
  style: string
  media_count?: number
  duration_seconds?: number
  error_message?: string
}

export interface ShareEventProps {
  render_id: string
  format?: 'vertical' | 'widescreen' | 'duet'
  platform?: string
}

export interface BillingEventProps {
  plan?: string
  interval?: 'monthly' | 'annual'
  amount_cents?: number
  currency?: string
}

export interface NpsEventProps {
  score: number
  comment?: string
  days_since_signup?: number
}
