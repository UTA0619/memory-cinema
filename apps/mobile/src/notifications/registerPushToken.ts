/* eslint-disable */
/**
 * registerForPushNotificationsAsync
 * Requests push-notification permissions, retrieves the Expo push token,
 * and registers it with the MemoryCinema backend.
 */

import * as Notifications from 'expo-notifications'
import * as Device from 'expo-device'
import { Platform } from 'react-native'

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

export interface RegisterPushTokenOptions {
  /** Base URL of the MemoryCinema web app, e.g. https://app.memorycinema.com */
  apiBaseUrl: string
  /** Supabase auth access token for the current user */
  accessToken: string
}

export interface RegisterPushTokenResult {
  token: string
  registered: boolean
}

/**
 * Requests notification permissions, fetches the Expo push token,
 * and POSTs it to /api/devices/push-token.
 */
export async function registerForPushNotificationsAsync(
  opts: RegisterPushTokenOptions,
): Promise<RegisterPushTokenResult | null> {
  if (!Device.isDevice) {
    console.warn(JSON.stringify({ level: 'warn', msg: 'push_token_skip_simulator' }))
    return null
  }

  // Android: set notification channel
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('render-complete', {
      name: 'Render Complete',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#c9a84c',
    })
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync()
  let finalStatus = existingStatus

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync()
    finalStatus = status
  }

  if (finalStatus !== 'granted') {
    console.warn(JSON.stringify({ level: 'warn', msg: 'push_permission_denied' }))
    return null
  }

  const tokenData = await Notifications.getExpoPushTokenAsync({
    projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
  })
  const token = tokenData.data

  console.log(JSON.stringify({ level: 'info', msg: 'push_token_obtained', token }))

  try {
    const response = await fetch(`${opts.apiBaseUrl}/api/devices/push-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${opts.accessToken}`,
      },
      body: JSON.stringify({
        token,
        platform: Platform.OS,
        deviceName: Device.deviceName ?? 'unknown',
      }),
    })

    if (!response.ok) {
      const body = await response.text()
      console.error(
        JSON.stringify({
          level: 'error',
          msg: 'push_token_register_failed',
          status: response.status,
          body,
        }),
      )
      return { token, registered: false }
    }

    console.log(JSON.stringify({ level: 'info', msg: 'push_token_registered' }))
    return { token, registered: true }
  } catch (err) {
    console.error(
      JSON.stringify({ level: 'error', msg: 'push_token_register_error', err: String(err) }),
    )
    return { token, registered: false }
  }
}
