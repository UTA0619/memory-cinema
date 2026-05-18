/* eslint-disable */
/**
 * CinematicPlayer — full-screen video player with letterbox bars,
 * animated playback controls, and native share sheet.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native'
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av'
import * as Sharing from 'expo-sharing'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated'
import { Play, Pause, X, Share2 } from 'lucide-react-native'

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window')

// Standard cinematic aspect ratio 2.39:1 (anamorphic scope)
const VIDEO_RATIO = 16 / 9
const VIDEO_HEIGHT = SCREEN_WIDTH / VIDEO_RATIO
const LETTERBOX_HEIGHT = (SCREEN_HEIGHT - VIDEO_HEIGHT) / 2

const CONTROLS_FADE_DELAY_MS = 3000

export interface CinematicPlayerProps {
  uri: string
  title: string
  thumbnailUri?: string
  onClose?: () => void
}

export default function CinematicPlayer({
  uri,
  title,
  thumbnailUri,
  onClose,
}: CinematicPlayerProps) {
  const videoRef = useRef<Video>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Animated values
  const controlsOpacity = useSharedValue(1)
  const playBtnScale = useSharedValue(1)

  // ── Control visibility ───────────────────────────────────────────────────

  const showControls = useCallback(() => {
    controlsOpacity.value = withTiming(1, { duration: 200, easing: Easing.out(Easing.ease) })
    if (hideTimer.current) clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => {
      controlsOpacity.value = withTiming(0, { duration: 500, easing: Easing.in(Easing.ease) })
    }, CONTROLS_FADE_DELAY_MS)
  }, [controlsOpacity])

  useEffect(() => {
    showControls()
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current)
    }
  }, [showControls])

  // ── Playback status ──────────────────────────────────────────────────────

  const onPlaybackStatusUpdate = useCallback((status: AVPlaybackStatus) => {
    if (!status.isLoaded) return
    setIsPlaying(status.isPlaying)
    setPosition(status.positionMillis)
    setDuration(status.durationMillis ?? 0)
  }, [])

  // ── Controls ─────────────────────────────────────────────────────────────

  const togglePlayback = useCallback(async () => {
    showControls()
    playBtnScale.value = withSpring(0.85, { damping: 6, stiffness: 200 }, () => {
      playBtnScale.value = withSpring(1, { damping: 6, stiffness: 200 })
    })
    if (isPlaying) {
      await videoRef.current?.pauseAsync()
    } else {
      await videoRef.current?.playAsync()
    }
  }, [isPlaying, playBtnScale, showControls])

  const seek = useCallback(
    async (delta: number) => {
      showControls()
      const next = Math.max(0, Math.min(duration, position + delta))
      await videoRef.current?.setPositionAsync(next)
    },
    [duration, position, showControls],
  )

  const handleShare = useCallback(async () => {
    const available = await Sharing.isAvailableAsync()
    if (available) {
      await Sharing.shareAsync(uri, { mimeType: 'video/mp4', dialogTitle: title })
    }
  }, [uri, title])

  // ── Progress bar ──────────────────────────────────────────────────────────

  const progress = duration > 0 ? position / duration : 0
  const progressWidth = SCREEN_WIDTH * progress

  // ── Animated styles ───────────────────────────────────────────────────────

  const controlsAnimStyle = useAnimatedStyle(() => ({
    opacity: controlsOpacity.value,
  }))
  const playBtnAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playBtnScale.value }],
  }))

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000)
    const m = Math.floor(s / 60)
    return `${m}:${String(s % 60).padStart(2, '0')}`
  }

  return (
    <Pressable style={styles.container} onPress={showControls}>
      {/* Letterbox top */}
      <View style={[styles.letterbox, { height: LETTERBOX_HEIGHT }]} />

      {/* Video */}
      <Video
        ref={videoRef}
        source={{ uri }}
        posterSource={thumbnailUri ? { uri: thumbnailUri } : undefined}
        style={styles.video}
        resizeMode={ResizeMode.CONTAIN}
        onPlaybackStatusUpdate={onPlaybackStatusUpdate}
        shouldPlay={false}
        useNativeControls={false}
      />

      {/* Letterbox bottom */}
      <View style={[styles.letterbox, { height: LETTERBOX_HEIGHT }]} />

      {/* Overlay controls */}
      <Animated.View style={[StyleSheet.absoluteFillObject, styles.overlay, controlsAnimStyle]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <View style={styles.headerActions}>
            <Pressable onPress={handleShare} style={styles.iconBtn} hitSlop={8}>
              <Share2 color="#fff" size={22} />
            </Pressable>
            {onClose && (
              <Pressable onPress={onClose} style={styles.iconBtn} hitSlop={8}>
                <X color="#fff" size={24} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Centre play/pause */}
        <View style={styles.centreControls}>
          <Pressable onPress={() => seek(-10000)} hitSlop={12} style={styles.seekBtn}>
            <Text style={styles.seekLabel}>-10s</Text>
          </Pressable>
          <Animated.View style={playBtnAnimStyle}>
            <Pressable onPress={togglePlayback} style={styles.playBtn} hitSlop={12}>
              {isPlaying ? (
                <Pause color="#0a0a0a" size={32} fill="#0a0a0a" />
              ) : (
                <Play color="#0a0a0a" size={32} fill="#0a0a0a" />
              )}
            </Pressable>
          </Animated.View>
          <Pressable onPress={() => seek(10000)} hitSlop={12} style={styles.seekBtn}>
            <Text style={styles.seekLabel}>+10s</Text>
          </Pressable>
        </View>

        {/* Progress bar */}
        <View style={styles.progressContainer}>
          <Text style={styles.timeLabel}>{formatTime(position)}</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: progressWidth - 32 }]} />
          </View>
          <Text style={styles.timeLabel}>{formatTime(duration)}</Text>
        </View>
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
  },
  letterbox: {
    width: SCREEN_WIDTH,
    backgroundColor: '#000',
  },
  video: {
    width: SCREEN_WIDTH,
    height: VIDEO_HEIGHT,
  },
  overlay: {
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 12,
  },
  title: {
    flex: 1,
    color: '#fff',
    fontSize: 17,
    fontFamily: 'PlayfairDisplay_700Bold',
    marginRight: 12,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  iconBtn: {
    padding: 6,
  },
  centreControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  },
  seekBtn: {
    padding: 8,
  },
  seekLabel: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  playBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#c9a84c',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 48,
    gap: 8,
  },
  progressTrack: {
    flex: 1,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#c9a84c',
    borderRadius: 2,
  },
  timeLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    minWidth: 36,
    textAlign: 'center',
  },
})
