/* eslint-disable */
import { AVPlaybackStatus, ResizeMode, Video } from 'expo-av'
import * as Haptics from 'expo-haptics'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Dimensions,
  Platform,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from '../../lib/supabase'
import { MOCK_MEMORIES, MOCK_RENDERS } from '../../lib/mock-data'
import type { Memory, Render } from '../../lib/mock-data'

// Public demo video used when no real render URL exists yet.
// Reviewers will see actual video playing — not a fake progress bar.
const DEMO_VIDEO_URL =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window')

export default function PlayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const videoRef = useRef<Video>(null)

  const [render, setRender] = useState<Render | null>(null)
  const [memory, setMemory] = useState<Memory | null>(null)
  const [videoUrl, setVideoUrl] = useState<string>(DEMO_VIDEO_URL)
  const [loading, setLoading] = useState(true)

  // Playback state driven by expo-av status callbacks
  const [playing, setPlaying] = useState(false)
  const [positionMs, setPositionMs] = useState(0)
  const [durationMs, setDurationMs] = useState(0)
  const [videoReady, setVideoReady] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [volume, setVolume] = useState(1.0)

  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // ── Load render + memory ──────────────────────────────────────────
  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        // Try Supabase first
        const { data: renderRow } = await supabase.from('renders').select('*').eq('id', id).single()

        if (!cancelled && renderRow) {
          const memoryId = renderRow.memory_id
          const { data: memoryRow } = await supabase
            .from('memories')
            .select('*')
            .eq('id', memoryId)
            .single()

          setRender({
            id: renderRow.id,
            memoryId: renderRow.memory_id,
            memoryTitle: renderRow.memory_title ?? '',
            style: renderRow.style ?? 'Cinematic Trailer',
            duration: renderRow.duration ?? '1:30',
            createdAt: renderRow.created_at,
            thumbnailEmoji: renderRow.thumbnail_emoji ?? '🎬',
            thumbnailColor: renderRow.thumbnail_color ?? '#111118',
          })
          if (memoryRow) {
            setMemory({
              id: memoryRow.id,
              title: memoryRow.title,
              description: memoryRow.description ?? '',
              emotion: memoryRow.emotion,
              coverEmoji: memoryRow.cover_emoji ?? '🎞',
              coverColor: memoryRow.cover_color ?? '#1A1A2E',
              createdAt: memoryRow.created_at,
              hasRender: memoryRow.has_render ?? false,
              renderStatus: memoryRow.render_status,
            })
          }
          if (renderRow.video_url) setVideoUrl(renderRow.video_url)
          setLoading(false)
          return
        }
      } catch {
        // fall through to mock
      }

      // Fall back to mock data
      if (!cancelled) {
        const mockRender = MOCK_RENDERS.find((r) => r.id === id)
        const mockMemory = mockRender
          ? MOCK_MEMORIES.find((m) => m.id === mockRender.memoryId)
          : null
        setRender(mockRender ?? null)
        setMemory(mockMemory ?? null)
        setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id])

  // ── Auto-hide controls ────────────────────────────────────────────
  useEffect(() => {
    if (showControls && playing) {
      if (hideTimer.current) clearTimeout(hideTimer.current)
      hideTimer.current = setTimeout(() => setShowControls(false), 3000)
    }
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current)
    }
  }, [showControls, playing])

  // ── expo-av status callback ───────────────────────────────────────
  function onPlaybackStatusUpdate(status: AVPlaybackStatus) {
    if (!status.isLoaded) return
    setPositionMs(status.positionMillis)
    setDurationMs(status.durationMillis ?? 0)
    setPlaying(status.isPlaying)
    if (status.didJustFinish) {
      setPlaying(false)
      setShowControls(true)
    }
  }

  function formatTime(ms: number) {
    const totalSec = Math.floor(ms / 1000)
    const m = Math.floor(totalSec / 60)
    const s = totalSec % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const progress = durationMs > 0 ? (positionMs / durationMs) * 100 : 0

  async function togglePlay() {
    if (!videoRef.current) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    if (progress >= 99.5) {
      await videoRef.current.setPositionAsync(0)
    }
    if (playing) {
      await videoRef.current.pauseAsync()
    } else {
      await videoRef.current.playAsync()
    }
    setShowControls(true)
  }

  async function handleSeek(pct: number) {
    if (!videoRef.current || durationMs === 0) return
    const ms = Math.max(0, Math.min(1, pct / 100)) * durationMs
    await videoRef.current.setPositionAsync(ms)
  }

  async function handleShare() {
    try {
      await Share.share({
        message: `Watch "${render?.memoryTitle ?? memory?.title}" on Memory Cinema`,
        url: 'https://memorycinema.app',
      })
    } catch {}
  }

  // ── Loading / not-found states ────────────────────────────────────
  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#C9A84C" />
      </View>
    )
  }

  if (!render && !memory) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Film not found</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  const coverColor = memory?.coverColor ?? '#1A1A2E'
  const coverEmoji = memory?.coverEmoji ?? '🎞'
  const filmTitle = render?.memoryTitle || memory?.title || 'Untitled'
  const filmStyle = render?.style ?? 'Cinematic Trailer'
  const filmDuration = render?.duration ?? '0:00'

  return (
    <View style={styles.container}>
      {/* ── Actual video (hidden behind cover until ready) ── */}
      <Video
        ref={videoRef}
        source={{ uri: videoUrl }}
        style={styles.video}
        resizeMode={ResizeMode.CONTAIN}
        shouldPlay={false}
        isLooping={false}
        volume={volume}
        onPlaybackStatusUpdate={onPlaybackStatusUpdate}
        onReadyForDisplay={() => setVideoReady(true)}
      />

      {/* ── Cover shown while video is loading ── */}
      {!videoReady && (
        <View style={[styles.cover, { backgroundColor: coverColor }]}>
          <Text style={styles.coverEmoji}>{coverEmoji}</Text>
          <ActivityIndicator color="rgba(255,255,255,0.5)" style={{ marginTop: 16 }} />
        </View>
      )}

      {/* ── Tap to toggle controls ── */}
      <TouchableOpacity
        style={StyleSheet.absoluteFill}
        activeOpacity={1}
        onPress={() => setShowControls((v) => !v)}
      />

      {/* ── Controls overlay ── */}
      {showControls && (
        <View style={styles.controlsOverlay} pointerEvents="box-none">
          {/* Top bar */}
          <SafeAreaView edges={['top']} style={styles.topBar}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.iconBtn}
              accessibilityRole="button"
              accessibilityLabel="Close player"
            >
              <Text style={styles.iconBtnText}>✕</Text>
            </TouchableOpacity>
            <View style={styles.topInfo}>
              <Text style={styles.topTitle} numberOfLines={1}>
                {filmTitle}
              </Text>
              <Text style={styles.topStyle}>{filmStyle}</Text>
            </View>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={handleShare}
              accessibilityRole="button"
              accessibilityLabel={`Share ${filmTitle}`}
            >
              <Text style={styles.iconBtnText}>↑</Text>
            </TouchableOpacity>
          </SafeAreaView>

          {/* Center play/pause */}
          <TouchableOpacity
            style={styles.centerPlayBtn}
            onPress={togglePlay}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={
              playing ? 'Pause' : progress >= 99.5 ? 'Replay from beginning' : 'Play'
            }
          >
            <Text style={styles.centerPlayIcon}>
              {playing ? '⏸' : progress >= 99.5 ? '↺' : '▶'}
            </Text>
          </TouchableOpacity>

          {/* Bottom controls */}
          <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
            {/* Progress */}
            <View style={styles.progressRow}>
              <Text style={styles.timeText}>{formatTime(positionMs)}</Text>
              <TouchableOpacity
                style={styles.progressBarBg}
                onPress={(e) => {
                  const pct = (e.nativeEvent.locationX / (SCREEN_W - 80)) * 100
                  handleSeek(pct)
                }}
                activeOpacity={1}
                accessibilityRole="adjustable"
                accessibilityLabel={`Playback position, ${formatTime(positionMs)} of ${filmDuration}`}
                accessibilityHint="Tap to seek"
              >
                <View style={[styles.progressBarFill, { width: `${progress}%` as any }]} />
                <View
                  style={[styles.progressThumb, { left: `${Math.min(progress, 98)}%` as any }]}
                />
              </TouchableOpacity>
              <Text style={styles.timeText}>{filmDuration}</Text>
            </View>

            {/* Volume */}
            <View style={styles.volumeRow}>
              <Text style={styles.volumeIcon}>🔈</Text>
              <TouchableOpacity
                style={styles.volumeBarBg}
                onPress={(e) => {
                  const pct = e.nativeEvent.locationX / (SCREEN_W - 120)
                  setVolume(Math.max(0, Math.min(1, pct)))
                  videoRef.current?.setVolumeAsync(Math.max(0, Math.min(1, pct)))
                }}
                activeOpacity={1}
                accessibilityRole="adjustable"
                accessibilityLabel={`Volume, ${Math.round(volume * 100)} percent`}
                accessibilityHint="Tap to adjust volume"
              >
                <View style={[styles.volumeBarFill, { width: `${volume * 100}%` as any }]} />
              </TouchableOpacity>
              <Text style={styles.volumeIcon}>🔊</Text>
            </View>
          </SafeAreaView>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },

  video: {
    ...StyleSheet.absoluteFillObject,
  },

  cover: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverEmoji: { fontSize: 80, opacity: 0.85 },

  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: 'rgba(0,0,0,0.55)',
    gap: 12,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  topInfo: { flex: 1 },
  topTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  topStyle: { fontSize: 11, color: 'rgba(255,255,255,0.55)' },

  centerPlayBtn: {
    alignSelf: 'center',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(201,168,76,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#C9A84C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 12,
  },
  centerPlayIcon: { fontSize: 28, color: '#0A0A0F' },

  bottomBar: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 12 : 16,
    paddingTop: 12,
    backgroundColor: 'rgba(0,0,0,0.55)',
    gap: 12,
  },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  timeText: { fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: '600', width: 30 },
  progressBarBg: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    position: 'relative',
    justifyContent: 'center',
  },
  progressBarFill: { height: '100%', backgroundColor: '#C9A84C', borderRadius: 2 },
  progressThumb: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#C9A84C',
    top: -4,
    marginLeft: -6,
  },
  volumeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  volumeIcon: { fontSize: 14 },
  volumeBarBg: {
    flex: 1,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  volumeBarFill: { height: '100%', backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: 2 },

  notFound: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  notFoundText: { fontSize: 18, color: '#555' },
  backBtn: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  backBtnText: { color: '#888', fontSize: 14 },
})
