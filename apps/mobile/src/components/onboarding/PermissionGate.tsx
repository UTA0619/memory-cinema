/* eslint-disable */
/**
 * PermissionGate – React Native component for requesting device permissions
 * during the onboarding flow.
 *
 * Handles Camera, Microphone, Photo Library, and Notifications permissions
 * with a clear rationale before triggering the system prompt.
 *
 * Usage:
 *   <PermissionGate
 *     permissions={['camera', 'photoLibrary']}
 *     onGranted={() => router.push('/onboarding/first-memory')}
 *   />
 */

import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Alert, Linking, Platform } from 'react-native'
import { Camera, useCameraPermissions, useMicrophonePermissions } from 'expo-camera'
import * as MediaLibrary from 'expo-media-library'
import * as Notifications from 'expo-notifications'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type PermissionType = 'camera' | 'microphone' | 'photoLibrary' | 'notifications'

interface PermissionInfo {
  type: PermissionType
  icon: string
  title: string
  rationale: string
}

const PERMISSION_INFO: Record<PermissionType, PermissionInfo> = {
  camera: {
    type: 'camera',
    icon: '📷',
    title: 'Camera',
    rationale: 'To capture new memories directly in the app.',
  },
  microphone: {
    type: 'microphone',
    icon: '🎙️',
    title: 'Microphone',
    rationale: 'To record voice narration for your cinematic memories.',
  },
  photoLibrary: {
    type: 'photoLibrary',
    icon: '🖼️',
    title: 'Photo Library',
    rationale: 'To import photos and videos from your camera roll.',
  },
  notifications: {
    type: 'notifications',
    icon: '🔔',
    title: 'Notifications',
    rationale: 'To let you know when your cinematic render is ready.',
  },
}

interface PermissionGateProps {
  /** Which permissions to request, in order */
  permissions: PermissionType[]
  /** Called when all requested permissions have been granted (or permanently denied — let the user proceed) */
  onGranted: () => void
  /** Called when the user taps "Skip for now" */
  onSkip?: () => void
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function PermissionGate({ permissions, onGranted, onSkip }: PermissionGateProps) {
  const [index, setIndex] = useState(0)
  const [requesting, setRequesting] = useState(false)

  const [cameraPermission, requestCamera] = useCameraPermissions()
  const [micPermission, requestMic] = useMicrophonePermissions()

  const current = permissions[index]
  const info = PERMISSION_INFO[current]
  const isLast = index === permissions.length - 1

  // Skip permissions that are already granted
  useEffect(() => {
    async function skipIfGranted() {
      const granted = await isGranted(current)
      if (granted) advance()
    }
    skipIfGranted()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])

  async function isGranted(type: PermissionType): Promise<boolean> {
    switch (type) {
      case 'camera':
        return cameraPermission?.granted ?? false
      case 'microphone':
        return micPermission?.granted ?? false
      case 'photoLibrary': {
        const { status } = await MediaLibrary.getPermissionsAsync()
        return status === 'granted'
      }
      case 'notifications': {
        const { status } = await Notifications.getPermissionsAsync()
        return status === 'granted'
      }
    }
  }

  function advance() {
    if (isLast) {
      onGranted()
    } else {
      setIndex((i) => i + 1)
    }
  }

  async function handleAllow() {
    setRequesting(true)
    try {
      let granted = false

      switch (current) {
        case 'camera': {
          const result = await requestCamera()
          granted = result.granted
          if (!result.granted && !result.canAskAgain) {
            showSettingsAlert('Camera')
          }
          break
        }
        case 'microphone': {
          const result = await requestMic()
          granted = result.granted
          if (!result.granted && !result.canAskAgain) {
            showSettingsAlert('Microphone')
          }
          break
        }
        case 'photoLibrary': {
          const result = await MediaLibrary.requestPermissionsAsync()
          granted = result.status === 'granted'
          if (!granted && !result.canAskAgain) {
            showSettingsAlert('Photo Library')
          }
          break
        }
        case 'notifications': {
          const result = await Notifications.requestPermissionsAsync()
          granted = result.status === 'granted'
          break
        }
      }

      // Advance regardless — we don't block the user on denied permissions
      advance()
    } finally {
      setRequesting(false)
    }
  }

  function showSettingsAlert(name: string) {
    Alert.alert(
      `${name} access required`,
      `Please enable ${name} access in Settings to use this feature.`,
      [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() },
      ],
    )
  }

  // Progress indicator
  const progressLabel = `${index + 1} of ${permissions.length}`

  return (
    <View style={styles.container}>
      {/* Progress */}
      <Text style={styles.progress}>{progressLabel}</Text>
      <View style={styles.dots}>
        {permissions.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === index && styles.dotActive, i < index && styles.dotDone]}
          />
        ))}
      </View>

      {/* Icon */}
      <Text style={styles.icon}>{info.icon}</Text>

      {/* Text */}
      <Text style={styles.title}>{info.title}</Text>
      <Text style={styles.rationale}>{info.rationale}</Text>

      {/* Actions */}
      <TouchableOpacity
        style={[styles.button, requesting && styles.buttonDisabled]}
        onPress={handleAllow}
        disabled={requesting}
        accessibilityRole="button"
        accessibilityLabel={`Allow ${info.title} access`}
      >
        <Text style={styles.buttonText}>{requesting ? 'Requesting…' : `Allow ${info.title}`}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.skipButton}
        onPress={() => (onSkip ? onSkip() : advance())}
        accessibilityRole="button"
        accessibilityLabel="Skip this permission"
      >
        <Text style={styles.skipText}>Not now</Text>
      </TouchableOpacity>
    </View>
  )
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  progress: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13,
    marginBottom: 12,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 48,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  dotActive: {
    backgroundColor: '#fff',
    width: 24,
  },
  dotDone: {
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  icon: {
    fontSize: 72,
    marginBottom: 24,
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  rationale: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 48,
  },
  button: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  skipButton: {
    paddingVertical: 12,
  },
  skipText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 15,
  },
})
