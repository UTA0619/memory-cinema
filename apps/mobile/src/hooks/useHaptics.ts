/* eslint-disable */
/**
 * useHaptics — thin wrappers around expo-haptics for consistent
 * tactile feedback throughout MemoryCinema.
 */

import { Platform } from 'react-native'
import * as Haptics from 'expo-haptics'

// ── Impact ────────────────────────────────────────────────────────────────────

export type ImpactStyle = 'light' | 'medium' | 'heavy' | 'soft' | 'rigid'

const IMPACT_MAP: Record<ImpactStyle, Haptics.ImpactFeedbackStyle> = {
  light: Haptics.ImpactFeedbackStyle.Light,
  medium: Haptics.ImpactFeedbackStyle.Medium,
  heavy: Haptics.ImpactFeedbackStyle.Heavy,
  soft: Haptics.ImpactFeedbackStyle.Soft,
  rigid: Haptics.ImpactFeedbackStyle.Rigid,
}

/**
 * Fires a haptic impact of the given style.
 * No-ops on Android devices that don't support haptics.
 */
export async function hapticImpact(style: ImpactStyle = 'medium'): Promise<void> {
  try {
    await Haptics.impactAsync(IMPACT_MAP[style])
  } catch {
    // Haptics not available on this device — silently ignore
  }
}

// ── Notification feedback ─────────────────────────────────────────────────────

/**
 * Success notification feedback (three ascending taps on iOS).
 */
export async function hapticSuccess(): Promise<void> {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
  } catch {
    // no-op
  }
}

/**
 * Error notification feedback (two descending taps on iOS).
 */
export async function hapticError(): Promise<void> {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
  } catch {
    // no-op
  }
}

/**
 * Warning notification feedback.
 */
export async function hapticWarning(): Promise<void> {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
  } catch {
    // no-op
  }
}

// ── Selection feedback ────────────────────────────────────────────────────────

/**
 * Light selection-changed feedback, e.g. when scrolling through pickers.
 */
export async function hapticSelection(): Promise<void> {
  try {
    await Haptics.selectionAsync()
  } catch {
    // no-op
  }
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export interface UseHapticsResult {
  impact: (style?: ImpactStyle) => Promise<void>
  success: () => Promise<void>
  error: () => Promise<void>
  warning: () => Promise<void>
  selection: () => Promise<void>
}

/**
 * React hook that returns all haptic helpers.
 * Using the hook ensures consistent API across components without
 * re-importing individual functions.
 */
export function useHaptics(): UseHapticsResult {
  return {
    impact: hapticImpact,
    success: hapticSuccess,
    error: hapticError,
    warning: hapticWarning,
    selection: hapticSelection,
  }
}
