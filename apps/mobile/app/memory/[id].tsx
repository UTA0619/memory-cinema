/* eslint-disable */
import * as Haptics from 'expo-haptics'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { EMOTION_COLOR, EMOTION_LABELS, MOCK_MEMORIES, MOCK_RENDERS } from '../../lib/mock-data'
import type { Memory, Render } from '../../lib/mock-data'
import { supabase } from '../../lib/supabase'

export default function MemoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()

  const [memory, setMemory] = useState<Memory | null>(null)
  const [existingRender, setExistingRender] = useState<Render | null>(null)
  const [loading, setLoading] = useState(true)

  const [renderQueued, setRenderQueued] = useState(false)
  const [renderProgress, setRenderProgress] = useState(0)
  const [renderJobId, setRenderJobId] = useState<string | null>(null)

  // ── Load memory + render ────────────────────────────────────────
  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        // Try Supabase first
        const { data: memRow, error } = await supabase
          .from('memories')
          .select('*')
          .eq('id', id)
          .single()

        if (!error && memRow && !cancelled) {
          setMemory({
            id: memRow.id,
            title: memRow.title,
            description: memRow.description ?? '',
            emotion: memRow.emotion,
            coverEmoji: memRow.cover_emoji ?? '🎞',
            coverColor: memRow.cover_color ?? '#1A1A2E',
            createdAt: memRow.created_at,
            hasRender: memRow.has_render ?? false,
            renderStatus: memRow.render_status,
            tags: memRow.tags ?? [],
            aiSummary: memRow.ai_summary ?? undefined,
            scenes: memRow.scenes ?? undefined,
          })

          // Fetch linked render
          const { data: renderRow } = await supabase
            .from('renders')
            .select('*')
            .eq('memory_id', id)
            .order('created_at', { ascending: false })
            .limit(1)
            .single()

          if (renderRow && !cancelled) {
            setExistingRender({
              id: renderRow.id,
              memoryId: renderRow.memory_id,
              memoryTitle: renderRow.memory_title ?? memRow.title,
              style: renderRow.style ?? 'Cinematic Trailer',
              duration: renderRow.duration ?? '1:30',
              createdAt: renderRow.created_at,
              thumbnailEmoji: renderRow.thumbnail_emoji ?? memRow.cover_emoji ?? '🎞',
              thumbnailColor: renderRow.thumbnail_color ?? memRow.cover_color ?? '#1A1A2E',
            })
          }

          setLoading(false)
          return
        }
      } catch {
        // fall through to mock
      }

      // Mock fallback
      if (!cancelled) {
        const mock = MOCK_MEMORIES.find((m) => m.id === id)
        setMemory(mock ?? null)
        const mockRender = mock ? MOCK_RENDERS.find((r) => r.memoryId === mock.id) : null
        setExistingRender(mockRender ?? null)
        setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [id])

  // ── Subscribe to render_jobs progress updates ───────────────────
  useEffect(() => {
    if (!renderJobId) return

    const channel = supabase
      .channel(`render-job-${renderJobId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'render_jobs', filter: `id=eq.${renderJobId}` },
        (payload) => {
          const row = payload.new as any
          if (row.progress !== undefined) setRenderProgress(row.progress)
          if (row.status === 'done') {
            setRenderProgress(100)
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
            // Refresh render
            supabase
              .from('renders')
              .select('*')
              .eq('memory_id', id)
              .order('created_at', { ascending: false })
              .limit(1)
              .single()
              .then(({ data }) => {
                if (data) {
                  setExistingRender({
                    id: data.id,
                    memoryId: data.memory_id,
                    memoryTitle: data.memory_title ?? memory?.title ?? '',
                    style: data.style ?? 'Cinematic Trailer',
                    duration: data.duration ?? '1:30',
                    createdAt: data.created_at,
                    thumbnailEmoji: data.thumbnail_emoji ?? '🎬',
                    thumbnailColor: data.thumbnail_color ?? '#111118',
                  })
                }
              })
          }
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [renderJobId])

  // ── Queue a new render job ──────────────────────────────────────
  async function handleCreateRender() {
    if (!memory) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        Alert.alert('Not signed in', 'Please sign in to create renders.')
        return
      }

      // Insert render_jobs row — backend worker picks this up
      const { data: job, error } = await supabase
        .from('render_jobs')
        .insert({
          memory_id: memory.id,
          user_id: user.id,
          style: 'Cinematic Trailer',
          status: 'pending',
          progress: 0,
        })
        .select()
        .single()

      if (error) {
        // Table may not exist — run demo mode
        if (
          error.code === '42P01' ||
          error.message.includes('relation') ||
          error.message.includes('does not exist')
        ) {
          runDemoProgress()
          return
        }
        throw error
      }

      setRenderQueued(true)
      setRenderJobId(job.id)
      setRenderProgress(0)

      // Also update memory.has_render + render_status
      await supabase
        .from('memories')
        .update({ has_render: true, render_status: 'pending' })
        .eq('id', memory.id)
    } catch (err: any) {
      Alert.alert(
        'Failed to start render',
        err?.message ?? 'Something went wrong. Please try again.',
        [{ text: 'OK' }],
      )
    }
  }

  // Demo progress for when DB tables don't exist yet
  function runDemoProgress() {
    setRenderQueued(true)
    setRenderProgress(0)
    let p = 0
    const interval = setInterval(() => {
      p += Math.random() * 6 + 3
      if (p >= 100) {
        p = 100
        clearInterval(interval)
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      }
      setRenderProgress(Math.min(Math.round(p), 100))
    }, 300)
  }

  // ── Loading state ───────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#C9A84C" />
        </View>
      </SafeAreaView>
    )
  }

  if (!memory) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundEmoji}>🎞</Text>
          <Text style={styles.notFoundText}>Memory not found</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  const emotionColor = EMOTION_COLOR[memory.emotion]

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Close button */}
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Close memory detail"
      >
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Hero cover */}
        <View style={[styles.heroCover, { backgroundColor: memory.coverColor }]}>
          <Text style={styles.heroEmoji}>{memory.coverEmoji}</Text>
          <View style={[styles.emotionPill, { backgroundColor: emotionColor + '33' }]}>
            <View style={[styles.emotionDot, { backgroundColor: emotionColor }]} />
            <Text style={[styles.emotionPillText, { color: emotionColor }]}>
              {EMOTION_LABELS[memory.emotion]}
            </Text>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.title}>{memory.title}</Text>
          <Text style={styles.date}>
            {new Date(memory.createdAt).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </Text>
          {memory.description ? <Text style={styles.description}>{memory.description}</Text> : null}

          {/* Tags */}
          {memory.tags && memory.tags.length > 0 && (
            <View style={styles.tagsRow}>
              {memory.tags.map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>#{tag}</Text>
                </View>
              ))}
            </View>
          )}

          {/* AI Summary */}
          {memory.aiSummary && (
            <View style={styles.aiSummaryCard}>
              <View style={styles.aiSummaryHeader}>
                <Text style={styles.aiSummaryIcon}>✦</Text>
                <Text style={styles.aiSummaryLabel}>AI Analysis</Text>
              </View>
              <Text style={styles.aiSummaryText}>{memory.aiSummary}</Text>
            </View>
          )}

          {/* Scene analysis */}
          {memory.scenes && memory.scenes.length > 0 && (
            <View style={styles.scenesSection}>
              <Text style={styles.sectionTitle}>Scene Analysis</Text>
              <Text style={styles.sectionSubtitle}>
                {memory.scenes.length} cinematic scenes detected
              </Text>
              {memory.scenes.map((scene) => (
                <View key={scene.number} style={styles.sceneCard}>
                  <View style={[styles.sceneAccent, { backgroundColor: scene.color }]} />
                  <View style={styles.sceneContent}>
                    <View style={styles.sceneHeader}>
                      <View style={styles.sceneNumberBadge}>
                        <Text style={styles.sceneNumber}>{scene.number}</Text>
                      </View>
                      <Text style={styles.sceneTitle}>{scene.title}</Text>
                    </View>
                    <Text style={styles.sceneDescription}>{scene.description}</Text>
                    <View style={styles.sceneFooter}>
                      <View style={[styles.moodBadge, { backgroundColor: scene.color + '25' }]}>
                        <Text style={[styles.moodText, { color: scene.color }]}>{scene.mood}</Text>
                      </View>
                      <Text style={styles.timestamp}>{scene.timestamp}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Render section */}
          <View style={styles.renderSection}>
            <Text style={styles.sectionTitle}>Cinematic Render</Text>

            {existingRender ? (
              <TouchableOpacity
                style={styles.watchButton}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
                  router.push(`/player/${existingRender.id}`)
                }}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={`Watch film: ${existingRender.style}, ${existingRender.duration}`}
                accessibilityHint="Opens the video player"
              >
                <Text style={styles.watchButtonEmoji}>▶</Text>
                <View>
                  <Text style={styles.watchButtonTitle}>Watch Film</Text>
                  <Text style={styles.watchButtonSub}>
                    {existingRender.style} · {existingRender.duration}
                  </Text>
                </View>
              </TouchableOpacity>
            ) : renderQueued ? (
              <View style={styles.progressCard}>
                <Text style={styles.progressTitle}>
                  {renderProgress < 100 ? '⏳ Rendering your film…' : '✅ Film ready!'}
                </Text>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: `${renderProgress}%` as any }]} />
                </View>
                <Text style={styles.progressPct}>{Math.round(renderProgress)}%</Text>
                {renderProgress === 100 && (
                  <TouchableOpacity
                    style={[styles.watchButton, { marginTop: 8 }]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
                      router.back()
                    }}
                    activeOpacity={0.85}
                    accessibilityRole="button"
                    accessibilityLabel="Watch your finished film in the Renders tab"
                  >
                    <Text style={styles.watchButtonEmoji}>▶</Text>
                    <View>
                      <Text style={styles.watchButtonTitle}>Watch Film</Text>
                      <Text style={styles.watchButtonSub}>View in Renders tab</Text>
                    </View>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <View style={styles.renderCta}>
                <Text style={styles.renderCtaText}>
                  Transform this memory into a cinematic film using AI
                </Text>
                <TouchableOpacity
                  style={styles.createRenderButton}
                  onPress={handleCreateRender}
                  activeOpacity={0.85}
                  accessibilityRole="button"
                  accessibilityLabel="Create cinematic film from this memory"
                  accessibilityHint="Starts AI rendering process"
                >
                  <Text style={styles.createRenderText}>🎬 Create Film</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0F' },
  scrollContent: { paddingBottom: 60 },

  closeButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 16,
    right: 16,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  heroCover: {
    height: 240,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  heroEmoji: { fontSize: 80 },
  emotionPill: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  emotionDot: { width: 6, height: 6, borderRadius: 3 },
  emotionPillText: { fontSize: 12, fontWeight: '700' },

  content: { padding: 20, gap: 16 },

  title: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 28,
    fontWeight: '700',
    color: '#F5F0E8',
    lineHeight: 34,
  },
  date: { fontSize: 13, color: '#666' },
  description: { fontSize: 15, color: '#A0A0B0', lineHeight: 22 },

  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  tagText: { color: '#888', fontSize: 12 },

  aiSummaryCard: {
    backgroundColor: 'rgba(201,168,76,0.06)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    padding: 16,
    gap: 10,
  },
  aiSummaryHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  aiSummaryIcon: { color: '#C9A84C', fontSize: 14 },
  aiSummaryLabel: {
    fontSize: 11,
    color: '#C9A84C',
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  aiSummaryText: { fontSize: 14, color: '#B0A080', lineHeight: 20, fontStyle: 'italic' },

  scenesSection: { gap: 12 },
  sectionTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 18,
    fontWeight: '700',
    color: '#F5F0E8',
  },
  sectionSubtitle: { fontSize: 12, color: '#555', marginTop: -8 },

  sceneCard: {
    flexDirection: 'row',
    backgroundColor: '#111118',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  sceneAccent: { width: 3 },
  sceneContent: { flex: 1, padding: 14, gap: 8 },
  sceneHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sceneNumberBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sceneNumber: { fontSize: 11, color: '#888', fontWeight: '700' },
  sceneTitle: { fontSize: 14, fontWeight: '700', color: '#E0E0F0', flex: 1 },
  sceneDescription: { fontSize: 13, color: '#777', lineHeight: 18 },
  sceneFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  moodBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  moodText: { fontSize: 11, fontWeight: '600' },
  timestamp: { fontSize: 11, color: '#444' },

  renderSection: { gap: 12 },
  watchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#C9A84C',
    borderRadius: 14,
    padding: 18,
  },
  watchButtonEmoji: { fontSize: 24, color: '#0A0A0F' },
  watchButtonTitle: { fontSize: 16, fontWeight: '700', color: '#0A0A0F' },
  watchButtonSub: { fontSize: 12, color: 'rgba(10,10,15,0.65)', marginTop: 1 },

  progressCard: {
    backgroundColor: '#111118',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: 12,
    alignItems: 'center',
  },
  progressTitle: { fontSize: 14, color: '#C9A84C', fontWeight: '600' },
  progressBarBg: {
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: '#C9A84C', borderRadius: 3 },
  progressPct: { fontSize: 13, color: '#888' },

  renderCta: {
    backgroundColor: '#111118',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: 14,
    alignItems: 'center',
  },
  renderCtaText: { fontSize: 13, color: '#888', textAlign: 'center', lineHeight: 18 },
  createRenderButton: {
    backgroundColor: '#C9A84C',
    borderRadius: 12,
    paddingHorizontal: 28,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
  },
  createRenderText: { color: '#0A0A0F', fontSize: 15, fontWeight: '700' },

  notFound: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  notFoundEmoji: { fontSize: 56, opacity: 0.3 },
  notFoundText: { fontSize: 18, color: '#555' },
  backBtn: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  backBtnText: { color: '#888', fontSize: 14 },
})
