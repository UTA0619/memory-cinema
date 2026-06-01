/* eslint-disable */
import * as Haptics from 'expo-haptics'
import { useState, useRef } from 'react'
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Animated,
} from 'react-native'
import { router } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import AsyncStorage from '@react-native-async-storage/async-storage'

const { width } = Dimensions.get('window')

const SLIDES = [
  {
    key: '1',
    emoji: '🎞',
    title: '思い出を映画に',
    subtitle: 'あなたの大切な記憶をAIが映画トレーラー・ドキュメンタリーに変換します',
    accent: '#C9A84C',
  },
  {
    key: '2',
    emoji: '🎭',
    title: '感情を可視化',
    subtitle: '喜び・郷愁・愛・驚きなど、あなたの感情の歴史がタイムラインで蘇ります',
    accent: '#818CF8',
  },
  {
    key: '3',
    emoji: '🚀',
    title: '未来への手紙',
    subtitle: '未来の自分へのメッセージをカプセルに込め、設定した日時に届けます',
    accent: '#2DD4BF',
  },
]

export default function OnboardingScreen() {
  const [index, setIndex] = useState(0)
  const flatListRef = useRef<FlatList>(null)
  const scrollX = useRef(new Animated.Value(0)).current

  async function finish() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    await AsyncStorage.setItem('onboarding_done', '1')
    router.replace('/(auth)/login')
  }

  function next() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    if (index < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: index + 1, animated: true })
    } else {
      finish()
    }
  }

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Animated.FlatList
        ref={flatListRef}
        data={SLIDES}
        keyExtractor={(i) => i.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: false,
        })}
        onMomentumScrollEnd={(e) => {
          setIndex(Math.round(e.nativeEvent.contentOffset.x / width))
        }}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={[styles.emojiCircle, { borderColor: item.accent + '44' }]}>
              <Text style={styles.emoji}>{item.emoji}</Text>
              <View style={[styles.emojiGlow, { backgroundColor: item.accent + '22' }]} />
            </View>
            <Text style={[styles.title, { color: item.accent }]}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </View>
        )}
      />

      {/* Dots */}
      <View style={styles.dots}>
        {SLIDES.map((s, i) => (
          <View
            key={s.key}
            style={[
              styles.dot,
              i === index && { backgroundColor: SLIDES[index].accent, width: 20 },
            ]}
          />
        ))}
      </View>

      {/* Buttons */}
      <View style={styles.btnRow}>
        {index < SLIDES.length - 1 ? (
          <>
            <TouchableOpacity
              onPress={finish}
              style={styles.skipBtn}
              accessibilityRole="button"
              accessibilityLabel="スキップしてログインへ"
            >
              <Text style={styles.skipText}>スキップ</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={next}
              style={[styles.nextBtn, { backgroundColor: SLIDES[index].accent }]}
              accessibilityRole="button"
              accessibilityLabel={`次のページへ、${index + 2}/${SLIDES.length}`}
            >
              <Text style={styles.nextText}>次へ →</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            onPress={finish}
            style={[styles.startBtn, { backgroundColor: SLIDES[index].accent }]}
            accessibilityRole="button"
            accessibilityLabel="Memory Cinemaをはじめる"
          >
            <Text style={styles.startText}>はじめる</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0A0F' },
  slide: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  emojiCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 48,
    position: 'relative',
  },
  emojiGlow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
  },
  emoji: { fontSize: 72 },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 20,
    textAlign: 'center',
  },
  subtitle: { fontSize: 17, color: '#888', lineHeight: 28, textAlign: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 24 },
  dot: {
    height: 8,
    width: 8,
    borderRadius: 4,
    backgroundColor: '#2A2A3A',
    transition: '0.3s',
  } as any,
  btnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingBottom: 16,
    gap: 12,
  },
  skipBtn: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  skipText: { color: '#555', fontSize: 15, fontWeight: '600' },
  nextBtn: { flex: 2, paddingVertical: 16, alignItems: 'center', borderRadius: 14 },
  nextText: { color: '#000', fontSize: 16, fontWeight: '700' },
  startBtn: { flex: 1, paddingVertical: 16, alignItems: 'center', borderRadius: 14 },
  startText: { color: '#000', fontSize: 17, fontWeight: '800', letterSpacing: 0.5 },
})
