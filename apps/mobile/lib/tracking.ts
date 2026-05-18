/* eslint-disable */
import {
  requestTrackingPermissionsAsync,
  getTrackingPermissionsAsync,
  PermissionStatus,
} from 'expo-tracking-transparency'

export type TrackingStatus =
  | 'authorized'
  | 'denied'
  | 'not-determined'
  | 'restricted'
  | 'unavailable'

/**
 * Request App Tracking Transparency (ATT) permission from the user.
 * Should be called after the app has fully loaded (not on cold launch).
 *
 * Issue #116 – ATT Prompt
 */
export async function requestTrackingAuthorization(): Promise<TrackingStatus> {
  try {
    const { status } = await requestTrackingPermissionsAsync()
    return mapPermissionStatus(status)
  } catch {
    // ATT is only available on iOS 14+; on older versions or Android, treat as authorized
    return 'authorized'
  }
}

/**
 * Check the current ATT authorization status without prompting.
 */
export async function getTrackingStatus(): Promise<TrackingStatus> {
  try {
    const { status } = await getTrackingPermissionsAsync()
    return mapPermissionStatus(status)
  } catch {
    return 'authorized'
  }
}

/**
 * Returns true if the user has granted tracking permission (or if the platform
 * does not require it, such as Android or iOS < 14).
 */
export async function isTrackingAuthorized(): Promise<boolean> {
  const status = await getTrackingStatus()
  return status === 'authorized' || status === 'unavailable'
}

function mapPermissionStatus(status: PermissionStatus): TrackingStatus {
  switch (status) {
    case PermissionStatus.GRANTED:
      return 'authorized'
    case PermissionStatus.DENIED:
      return 'denied'
    case PermissionStatus.UNDETERMINED:
      return 'not-determined'
    default:
      return 'unavailable'
  }
}
