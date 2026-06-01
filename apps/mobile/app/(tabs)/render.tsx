/* eslint-disable */
import * as Haptics from 'expo-haptics'
import { useRouter } from 'expo-router'
import { FlatList, Platform, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { Render } from '../../lib/mock-data'
import { useMemories, useRenders } from '../../lib/use-memories'

const STYLES_LIST = ['Nostalgic Documentary', 'Cinematic Trailer', 'Epic Montage', 'Quiet Memoir']

async function handleShare(render: Render) {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
  try {
    await Share.share({
      message: `Watch "${render.memoryTitle}" on Memory Cinema`,
      url: 'https://memorycinema.app',
    })
  } catch {}
}

export default function RenderScreen() {
  const router = useRouter()
  const { renders } = useRenders()
  const { memories } = useMemories()

  const totalRuntime = renders.reduce((acc, r) => {
    const [m, s] = r.duration.split(':').map(Number)
    return acc + m * 60 + (s || 0)
  }, 0)
  const totalMin = Math.floor(totalRuntime / 60)
  const totalSec = totalRuntime % 60

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle} accessibilityRole="header">
          Renders
        </Text>
        <Text style={styles.headerSubtitle}>Your cinematic films</Text>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow} accessibilityLabel="Render statistics">
        {[
          { label: 'Films', value: String(renders.length) },
          { label: 'Runtime', value: `${totalMin}m ${totalSec}s` },
          { label: 'Styles', value: String(new Set(renders.map((r) => r.style)).size) },
          { label: 'Memories', value: String(memories.filter((m) => m.hasRender).length) },
        ].map((stat) => (
          <View
            key={stat.label}
            style={styles.statCard}
            accessibilityLabel={`${stat.label}: ${stat.value}`}
          >
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Render list */}
      <FlatList
        data={renders}
        keyExtractor={(r) => r.id}
        renderItem={({ item: render }) => (
          <TouchableOpacity
            style={styles.renderCard}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
              router.push(`/player/${render.id}`)
            }}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={`Play ${render.memoryTitle}, ${render.style}, duration ${render.duration}`}
            accessibilityHint="Opens video player"
          >
            {/* Thumbnail */}
            <View style={[styles.thumbnail, { backgroundColor: render.thumbnailColor }]}>
              <Text style={styles.thumbnailEmoji}>{render.thumbnailEmoji}</Text>
              <View style={styles.playOverlay}>
                <View style={styles.playButton}>
                  <Text style={styles.playIcon}>▶</Text>
                </View>
              </View>
              <View style={styles.durationBadge}>
                <Text style={styles.durationText}>{render.duration}</Text>
              </View>
            </View>

            {/* Info */}
            <View style={styles.renderInfo}>
              <Text style={styles.renderTitle} numberOfLines={1}>
                {render.memoryTitle}
              </Text>
              <View style={styles.styleBadge}>
                <Text style={styles.styleText}>{render.style}</Text>
              </View>
              <Text style={styles.renderDate}>
                {new Date(render.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </Text>
            </View>

            {/* Share button */}
            <View style={styles.renderActions}>
              <TouchableOpacity
                style={styles.actionButton}
                activeOpacity={0.7}
                onPress={(e) => {
                  e.stopPropagation()
                  handleShare(render)
                }}
                accessibilityRole="button"
                accessibilityLabel={`Share ${render.memoryTitle}`}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.actionIcon}>↑</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={
          <View style={styles.emptyState} accessibilityLabel="No renders yet">
            <Text style={styles.emptyEmoji}>🎬</Text>
            <Text style={styles.emptyTitle}>No films yet</Text>
            <Text style={styles.emptyText}>Open a memory and render it into a cinematic film</Text>
          </View>
        }
        ListFooterComponent={
          renders.length > 0 ? (
            <View style={styles.createSection}>
              <Text style={styles.createTitle}>Create a new film</Text>
              <Text style={styles.createSubtitle}>
                Choose a memory and render it into a cinematic experience
              </Text>
              <View style={styles.styleGrid}>
                {STYLES_LIST.map((s) => (
                  <View key={s} style={styles.styleChip}>
                    <Text style={styles.styleChipText}>{s}</Text>
                  </View>
                ))}
              </View>
              <TouchableOpacity
                style={styles.createButton}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
                  router.push('/')
                }}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="Browse memories to create a new film"
              >
                <Text style={styles.createButtonText}>Browse Memories →</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0F' },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  headerTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 26,
    fontWeight: '700',
    color: '#C9A84C',
    letterSpacing: 0.5,
  },
  headerSubtitle: { fontSize: 12, color: '#666', marginTop: 2 },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    paddingVertical: 12,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 16,
    fontWeight: '700',
    color: '#F5F0E8',
  },
  statLabel: { fontSize: 10, color: '#555', marginTop: 2 },
  listContent: { paddingHorizontal: 20, paddingBottom: 120 },
  renderCard: {
    flexDirection: 'row',
    backgroundColor: '#111118',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  thumbnail: {
    width: 100,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbnailEmoji: { fontSize: 32 },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  playButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(201,168,76,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playIcon: { color: '#0A0A0F', fontSize: 14, marginLeft: 2 },
  durationBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: { color: '#fff', fontSize: 10, fontWeight: '600' },
  renderInfo: { flex: 1, padding: 12, justifyContent: 'center', gap: 5 },
  renderTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F5F0E8',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  styleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(201,168,76,0.12)',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  styleText: { color: '#C9A84C', fontSize: 10, fontWeight: '600' },
  renderDate: { fontSize: 11, color: '#555' },
  renderActions: { justifyContent: 'center', paddingRight: 14 },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.06)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionIcon: { color: '#888', fontSize: 14, fontWeight: '700' },
  emptyState: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyEmoji: { fontSize: 48, opacity: 0.4 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#444' },
  emptyText: { fontSize: 14, color: '#333', textAlign: 'center' },
  createSection: {
    marginTop: 32,
    backgroundColor: 'rgba(201,168,76,0.05)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    padding: 20,
    gap: 12,
  },
  createTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 18,
    fontWeight: '700',
    color: '#F5F0E8',
  },
  createSubtitle: { fontSize: 13, color: '#888', lineHeight: 18 },
  styleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  styleChip: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  styleChipText: { color: '#888', fontSize: 11, fontWeight: '500' },
  createButton: {
    backgroundColor: '#C9A84C',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  createButtonText: { color: '#0A0A0F', fontSize: 14, fontWeight: '700' },
})
