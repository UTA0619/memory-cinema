/* eslint-disable */
/**
 * RenderProgressActivity — TypeScript NativeModule interface stub for
 * ActivityKit Live Activity + Dynamic Island integration.
 *
 * IMPLEMENTATION NOTE:
 * This module requires a native Objective-C / Swift bridge built with
 * expo-modules-core (or react-native TurboModule).
 *
 * The Swift implementation lives at:
 *   apps/mobile/ios/RenderProgressAttributes.swift
 *
 * Setup steps:
 *   1. Add the `NSSupportsLiveActivities` key (true) to Info.plist.
 *   2. Implement the native module in ios/RenderProgressModule.swift using
 *      expo-modules-core's Module API.
 *   3. Register the module in AppDelegate via ExpoModulesProvider.
 *   4. Replace the stub calls below with the actual NativeModule bridge.
 */

import { NativeModules, Platform } from 'react-native'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface RenderProgressState {
  /** 0–100 */
  progress: number
  /** Human-readable stage label, e.g. "Generating narration…" */
  stageLabel: string
  /** ISO 8601 estimated completion time */
  estimatedCompletionAt?: string
}

export interface RenderProgressActivityModule {
  /**
   * Starts a Live Activity for the given render job.
   * @returns The activity token (used for updates/end), or null if not supported.
   */
  startActivity(jobId: string, initialState: RenderProgressState): Promise<string | null>

  /**
   * Updates an in-flight Live Activity.
   */
  updateActivity(activityToken: string, state: RenderProgressState): Promise<void>

  /**
   * Ends a Live Activity and optionally shows a final state for a few seconds.
   */
  endActivity(activityToken: string, finalState?: RenderProgressState): Promise<void>
}

// ── Native bridge (stub) ──────────────────────────────────────────────────────

const { RenderProgressActivity } = NativeModules as {
  RenderProgressActivity?: Partial<RenderProgressActivityModule>
}

const isSupported = Platform.OS === 'ios' && !!RenderProgressActivity

/**
 * Starts a render progress Live Activity.
 * Returns null on Android or when the native module is not installed.
 */
export async function startRenderActivity(
  jobId: string,
  initialState: RenderProgressState,
): Promise<string | null> {
  if (!isSupported || !RenderProgressActivity?.startActivity) {
    console.log(JSON.stringify({ level: 'info', msg: 'live_activity_not_supported' }))
    return null
  }
  return RenderProgressActivity.startActivity(jobId, initialState)
}

/**
 * Pushes a progress update to an active Live Activity.
 */
export async function updateRenderActivity(
  activityToken: string,
  state: RenderProgressState,
): Promise<void> {
  if (!isSupported || !RenderProgressActivity?.updateActivity) return
  return RenderProgressActivity.updateActivity(activityToken, state)
}

/**
 * Ends the Live Activity, showing an optional completion state.
 */
export async function endRenderActivity(
  activityToken: string,
  finalState?: RenderProgressState,
): Promise<void> {
  if (!isSupported || !RenderProgressActivity?.endActivity) return
  return RenderProgressActivity.endActivity(activityToken, finalState)
}

export default {
  isSupported,
  startRenderActivity,
  updateRenderActivity,
  endRenderActivity,
}
