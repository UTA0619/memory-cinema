/* eslint-disable */
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { Dimensions, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { MOCK_RENDERS, MOCK_MEMORIES } from '../../lib/mock-data'

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window')

export default function PlayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()

  const render = MOCK_RENDERS.find((r) => r.id === id)
  const memory = render ? MOCK_MEMORIES.find((m) => m.id === render.memoryId) : null

  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0) // 0–100
  const [showControls, setShowControls] = useState(true)
  const [volume, setVolume] = useState(80)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Parse total duration in seconds
  const totalDuration = (() => {
    if (!render) return 180
    const [m, s] = render.duration.split(':').map(Number)
    return m * 60 + s
  })()

  const currentSeconds = Math.floor((progress / 100) * totalDuration)
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  // Playback loop
  useEffect(() => {
    if (playing) {
      const step = 100 / (totalDuration * 10)
      intervalRef.current = setInterval(() => {
        setProgress((p) => {
          if (p + step >= 100) {
            setPlaying(false)
            clearInterval(intervalRef.current!)
            return 100
          }
          return p + step
        })
      }, 100)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [playing, totalDuration])

  // Auto-hide controls
  useEffect(() => {
    if (showControls && playing) {
      if (hideTimer.current) clearTimeout(hideTimer.current)
      hideTimer.current = setTimeout(() => setShowControls(false), 3000)
    }
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current)
    }
  }, [showControls, playing])

  function handleTap() {
    setShowControls((v) => !v)
  }

  function handleSeek(pct: number) {
    setProgress(Math.max(0, Math.min(100, pct)))
  }

  if (!render || !memory) {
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

  return (
    <View style={styles.container}>
      {/* "Screen" — colored backdrop simulating the film */}
      <TouchableOpacity style={styles.screen} activeOpacity={1} onPress={handleTap}>
        <View style={[styles.filmBg, { backgroundColor: memory.coverColor }]}>
          {/* Letterbox bars */}
          <View style={styles.letterboxTop} />
          <View style={styles.letterboxBottom} />

          {/* Center content */}
          <View style={styles.filmCenter}>
            <Text style={styles.filmEmoji}>{memory.coverEmoji}</Text>
            <Text style={styles.filmTitle}>{memory.title}</Text>
            <Text style={styles.filmStyle}>{render.style}</Text>
          </View>

          {/* Film grain overlay */}
          <View style={styles.grainOverlay} pointerEvents="none" />
        </View>
      </TouchableOpacity>

      {/* Controls overlay */}
      {showControls && (
        <View style={styles.controlsOverlay} pointerEvents="box-none">
          {/* Top bar */}
          <SafeAreaView edges={['top']} style={styles.topBar}>
            <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
            <View style={styles.topInfo}>
              <Text style={styles.topTitle} numberOfLines={1}>
                {memory.title}
              </Text>
              <Text style={styles.topStyle}>{render.style}</Text>
            </View>
            <TouchableOpacity style={styles.shareBtn}>
              <Text style={styles.shareBtnText}>↑</Text>
            </TouchableOpacity>
          </SafeAreaView>

          {/* Center play/pause */}
          <TouchableOpacity
            style={styles.centerPlayBtn}
            onPress={() => {
              if (progress >= 100) setProgress(0)
              setPlaying((v) => !v)
              setShowControls(true)
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.centerPlayIcon}>{playing ? '⏸' : progress >= 100 ? '↺' : '▶'}</Text>
          </TouchableOpacity>

          {/* Bottom controls */}
          <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
            {/* Time + progress */}
            <View style={styles.progressRow}>
              <Text style={styles.timeText}>{formatTime(currentSeconds)}</Text>
              <TouchableOpacity
                style={styles.progressBarBg}
                onPress={(e) => {
                  const pct = (e.nativeEvent.locationX / (SCREEN_W - 80)) * 100
                  handleSeek(pct)
                }}
                activeOpacity={1}
              >
                <View style={[styles.progressBarFill, { width: `${progress}%` as any }]} />
                <View
                  style={[styles.progressThumb, { left: `${Math.min(progress, 98)}%` as any }]}
                />
              </TouchableOpacity>
              <Text style={styles.timeText}>{render.duration}</Text>
            </View>

            {/* Volume row */}
            <View style={styles.volumeRow}>
              <Text style={styles.volumeIcon}>🔈</Text>
              <TouchableOpacity
                style={styles.volumeBarBg}
                onPress={(e) => {
                  const pct = (e.nativeEvent.locationX / (SCREEN_W - 120)) * 100
                  setVolume(Math.max(0, Math.min(100, pct)))
                }}
                activeOpacity={1}
              >
                <View style={[styles.volumeBarFill, { width: `${volume}%` as any }]} />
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

  screen: { flex: 1 },
  filmBg: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  letterboxTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: SCREEN_H * 0.1,
    backgroundColor: '#000',
  },
  letterboxBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_H * 0.1,
    backgroundColor: '#000',
  },
  filmCenter: { alignItems: 'center', gap: 12 },
  filmEmoji: { fontSize: 80, opacity: 0.85 },
  filmTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    paddingHorizontal: 24,
  },
  filmStyle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  grainOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.06,
    backgroundColor: 'transparent',
  },

  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    backgroundColor: 'rgba(0,0,0,0.55)',
    gap: 12,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  topInfo: { flex: 1 },
  topTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  topStyle: { fontSize: 11, color: 'rgba(255,255,255,0.55)' },
  shareBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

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
    backgroundColor: 'rgba(0,0,0,0.55)',
    gap: 12,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  timeText: { fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: '600', width: 30 },
  progressBarBg: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    position: 'relative',
    justifyContent: 'center',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#C9A84C',
    borderRadius: 2,
  },
  progressThumb: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#C9A84C',
    top: -4,
    marginLeft: -6,
  },
  volumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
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
