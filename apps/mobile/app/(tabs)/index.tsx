/* eslint-disable */
import * as Haptics from 'expo-haptics'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { EMOTION_COLOR, EMOTION_LABELS, type Emotion, type Memory } from '../../lib/mock-data'
import { useMemories } from '../../lib/use-memories'

const EMOTIONS: Emotion[] = ['joy', 'nostalgia', 'melancholy', 'love', 'wonder', 'anticipation']

function MemoryCard({ memory, onPress }: { memory: Memory; onPress: () => void }) {
  const emotionColor = EMOTION_COLOR[memory.emotion]
  const statusBadge =
    memory.renderStatus === 'done'
      ? '🎬 Rendered'
      : memory.renderStatus === 'processing'
        ? '⏳ Processing'
        : memory.hasRender
          ? '📋 Queued'
          : null

  function handlePress() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    onPress()
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.85}
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`${memory.title}, ${EMOTION_LABELS[memory.emotion]} memory${statusBadge ? `, ${statusBadge}` : ''}`}
      accessibilityHint="Opens memory details"
    >
      {/* Cover */}
      <View style={[styles.cardCover, { backgroundColor: memory.coverColor }]}>
        <Text style={styles.cardEmoji}>{memory.coverEmoji}</Text>
        {/* Emotion badge */}
        <View style={[styles.emotionBadge, { backgroundColor: emotionColor + '33' }]}>
          <View style={[styles.emotionDot, { backgroundColor: emotionColor }]} />
          <Text style={[styles.emotionBadgeText, { color: emotionColor }]}>
            {EMOTION_LABELS[memory.emotion]}
          </Text>
        </View>
        {/* Render status */}
        {statusBadge && (
          <View style={styles.renderBadge}>
            <Text style={styles.renderBadgeText}>{statusBadge}</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {memory.title}
        </Text>
        <Text style={styles.cardDescription} numberOfLines={2}>
          {memory.description}
        </Text>
        <View style={styles.cardFooter}>
          <Text style={styles.cardDate}>
            {new Date(memory.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </Text>
          {memory.scenes && <Text style={styles.sceneCount}>{memory.scenes.length} scenes</Text>}
        </View>
      </View>
    </TouchableOpacity>
  )
}

export default function MemoriesScreen() {
  const router = useRouter()
  const [activeFilter, setActiveFilter] = useState<Emotion | 'all'>('all')
  const { memories, loading } = useMemories()

  const filtered =
    activeFilter === 'all' ? memories : memories.filter((m) => m.emotion === activeFilter)

  const countFor = (e: Emotion) => memories.filter((m) => m.emotion === e).length

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Memory Cinema</Text>
          <Text style={styles.headerSubtitle}>
            {memories.length} memories · {filtered.length} showing
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
            router.push('/capture')
          }}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Add new memory"
        >
          <Text style={styles.addButtonText}>+ New</Text>
        </TouchableOpacity>
      </View>

      {/* Emotion filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersContainer}
        style={styles.filtersScroll}
      >
        <Pressable
          onPress={() => {
            Haptics.selectionAsync()
            setActiveFilter('all')
          }}
          style={[styles.filterChip, activeFilter === 'all' && styles.filterChipActive]}
          accessibilityRole="button"
          accessibilityLabel={`Show all memories, ${memories.length} total`}
          accessibilityState={{ selected: activeFilter === 'all' }}
        >
          <Text
            style={[styles.filterChipText, activeFilter === 'all' && styles.filterChipTextActive]}
          >
            All {memories.length}
          </Text>
        </Pressable>
        {EMOTIONS.map((e) => (
          <Pressable
            key={e}
            onPress={() => {
              Haptics.selectionAsync()
              setActiveFilter(e)
            }}
            style={[
              styles.filterChip,
              activeFilter === e && styles.filterChipActive,
              activeFilter === e && { borderColor: EMOTION_COLOR[e] },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Filter by ${EMOTION_LABELS[e]}, ${countFor(e)} memories`}
            accessibilityState={{ selected: activeFilter === e }}
          >
            <View
              style={[
                styles.filterDot,
                { backgroundColor: EMOTION_COLOR[e] },
                activeFilter !== e && { opacity: 0.5 },
              ]}
            />
            <Text
              style={[
                styles.filterChipText,
                activeFilter === e && styles.filterChipTextActive,
                activeFilter === e && { color: EMOTION_COLOR[e] },
              ]}
            >
              {EMOTION_LABELS[e]} {countFor(e)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Memory list */}
      <FlatList
        data={filtered}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => (
          <MemoryCard memory={item} onPress={() => router.push(`/memory/${item.id}`)} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🎞</Text>
            <Text style={styles.emptyTitle}>No memories yet</Text>
            <Text style={styles.emptyText}>Capture your first cinematic memory</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
          router.push('/capture')
        }}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Create new memory"
        accessibilityHint="Opens the memory capture screen"
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 26,
    fontWeight: '700',
    color: '#C9A84C',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  addButton: {
    backgroundColor: 'rgba(201,168,76,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.35)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#C9A84C',
    fontSize: 13,
    fontWeight: '600',
  },
  filtersScroll: {
    flexGrow: 0,
    marginBottom: 8,
  },
  filtersContainer: {
    paddingHorizontal: 20,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  filterChipActive: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(201,168,76,0.5)',
  },
  filterDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  filterChipText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#F5F0E8',
  },
  listContent: {
    padding: 20,
    paddingBottom: 120,
  },
  card: {
    backgroundColor: '#111118',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  cardCover: {
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  cardEmoji: {
    fontSize: 56,
  },
  emotionBadge: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  emotionDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  emotionBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  renderBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  renderBadgeText: {
    color: '#F5F0E8',
    fontSize: 11,
    fontWeight: '500',
  },
  cardContent: {
    padding: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F5F0E8',
    marginBottom: 4,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  cardDescription: {
    fontSize: 13,
    color: '#888',
    lineHeight: 18,
    marginBottom: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardDate: {
    fontSize: 11,
    color: '#555',
  },
  sceneCount: {
    fontSize: 11,
    color: '#555',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 12,
  },
  emptyEmoji: {
    fontSize: 48,
    opacity: 0.4,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#444',
  },
  emptyText: {
    fontSize: 14,
    color: '#333',
  },
  fab: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 108 : 84,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#C9A84C',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#C9A84C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  fabText: {
    color: '#0A0A0F',
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 32,
  },
})
