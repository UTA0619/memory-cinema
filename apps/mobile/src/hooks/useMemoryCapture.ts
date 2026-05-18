/* eslint-disable */
/**
 * useMemoryCapture — native media capture hooks
 * Provides camera capture, voice recording, and photo library picking.
 */

import { useState, useRef, useCallback } from 'react'
import { Alert } from 'react-native'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { Audio } from 'expo-av'
import * as ImagePicker from 'expo-image-picker'

// ── Camera ────────────────────────────────────────────────────────────────────

export interface UseCameraResult {
  hasPermission: boolean
  cameraRef: React.RefObject<CameraView>
  requestPermission: () => Promise<void>
  takePicture: () => Promise<string | null>
  videoUri: string | null
  startVideoRecording: () => Promise<void>
  stopVideoRecording: () => void
  isRecordingVideo: boolean
}

export function useCamera(): UseCameraResult {
  const [permission, requestPermissionRaw] = useCameraPermissions()
  const cameraRef = useRef<CameraView>(null)
  const [videoUri, setVideoUri] = useState<string | null>(null)
  const [isRecordingVideo, setIsRecordingVideo] = useState(false)

  const requestPermission = useCallback(async () => {
    await requestPermissionRaw()
  }, [requestPermissionRaw])

  const takePicture = useCallback(async (): Promise<string | null> => {
    if (!cameraRef.current) return null
    if (!permission?.granted) {
      Alert.alert('Permission required', 'Camera access is needed to capture memories.')
      return null
    }
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.9 })
      return photo?.uri ?? null
    } catch (err) {
      console.error(
        JSON.stringify({ level: 'error', msg: 'take_picture_failed', err: String(err) }),
      )
      return null
    }
  }, [permission])

  const startVideoRecording = useCallback(async () => {
    if (!cameraRef.current || !permission?.granted) return
    try {
      setIsRecordingVideo(true)
      const video = await cameraRef.current.recordAsync({ maxDuration: 120 })
      setVideoUri(video?.uri ?? null)
    } catch (err) {
      console.error(
        JSON.stringify({ level: 'error', msg: 'video_record_failed', err: String(err) }),
      )
    } finally {
      setIsRecordingVideo(false)
    }
  }, [permission])

  const stopVideoRecording = useCallback(() => {
    cameraRef.current?.stopRecording()
  }, [])

  return {
    hasPermission: permission?.granted ?? false,
    cameraRef,
    requestPermission,
    takePicture,
    videoUri,
    startVideoRecording,
    stopVideoRecording,
    isRecordingVideo,
  }
}

// ── Voice Recorder ────────────────────────────────────────────────────────────

export interface UseVoiceRecorderResult {
  isRecording: boolean
  audioUri: string | null
  startRecording: () => Promise<void>
  stopRecording: () => Promise<string | null>
}

export function useVoiceRecorder(): UseVoiceRecorderResult {
  const [isRecording, setIsRecording] = useState(false)
  const [audioUri, setAudioUri] = useState<string | null>(null)
  const recordingRef = useRef<Audio.Recording | null>(null)

  const startRecording = useCallback(async () => {
    try {
      const { granted } = await Audio.requestPermissionsAsync()
      if (!granted) {
        Alert.alert('Permission required', 'Microphone access is needed to record voice memories.')
        return
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      })

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      )
      recordingRef.current = recording
      setIsRecording(true)
    } catch (err) {
      console.error(
        JSON.stringify({ level: 'error', msg: 'start_recording_failed', err: String(err) }),
      )
    }
  }, [])

  const stopRecording = useCallback(async (): Promise<string | null> => {
    if (!recordingRef.current) return null
    try {
      await recordingRef.current.stopAndUnloadAsync()
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false })
      const uri = recordingRef.current.getURI()
      recordingRef.current = null
      setIsRecording(false)
      setAudioUri(uri ?? null)
      return uri ?? null
    } catch (err) {
      console.error(
        JSON.stringify({ level: 'error', msg: 'stop_recording_failed', err: String(err) }),
      )
      return null
    }
  }, [])

  return { isRecording, audioUri, startRecording, stopRecording }
}

// ── Photo Picker ──────────────────────────────────────────────────────────────

export interface UsePhotoPickerResult {
  pickImages: (maxCount?: number) => Promise<string[]>
}

export function usePhotoPicker(): UsePhotoPickerResult {
  const pickImages = useCallback(async (maxCount = 10): Promise<string[]> => {
    const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!granted) {
      Alert.alert('Permission required', 'Photo library access is needed to select memories.')
      return []
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: maxCount,
      quality: 0.9,
      exif: true,
    })

    if (result.canceled) return []
    return result.assets.map((a) => a.uri)
  }, [])

  return { pickImages }
}
